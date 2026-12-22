import Usuario from '../models/Usuario.js'
import crypto from 'crypto'
import { subirImagenCloudinary, borrarImagenCloudinary } from '../helpers/uploadCloudinary.js'
import { sendMailToRegister, sendMailToRecoveryPassword, sendMailToNewUser } from '../config/nodemailer.js'
import { crearTokenJWT } from '../helpers/crearJWT.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/
const PASSWORD_MIN = 6
const TELEFONO_REGEX = /^09\d{8}$/
const CEDULA_REGEX = /^\d{10}$/

// ================================================================
// Registro y confirmación de cuenta (Diego)
// ================================================================

const registro = async (req, res) => {
    try {
        const { nombre, username, email, password } = req.body || {}

        // 1. Validaciones
        if ([nombre, username, email, password].some(campo => !campo || !String(campo).trim())) {
            return res.status(400).json({ msg: 'Lo sentimos, debes llenar todos los campos' })
        }

        const emailNormalizado = String(email).trim().toLowerCase()
        const usernameNormalizado = String(username).trim().toLowerCase()

        if (!EMAIL_REGEX.test(emailNormalizado)) {
            return res.status(400).json({ msg: 'Lo sentimos, el correo no es válido' })
        }
        if (!USERNAME_REGEX.test(usernameNormalizado)) {
            return res.status(400).json({ msg: 'El usuario debe tener entre 3 y 20 letras, números o guion bajo' })
        }
        if (String(password).length < PASSWORD_MIN) {
            return res.status(400).json({ msg: `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres` })
        }

        if (await Usuario.findOne({ email: emailNormalizado })) {
            return res.status(400).json({ msg: 'Lo sentimos, el correo ya se encuentra registrado' })
        }
        if (await Usuario.findOne({ username: usernameNormalizado })) {
            return res.status(400).json({ msg: 'Lo sentimos, ese nombre de usuario ya está en uso' })
        }

        // 2. Lógica del negocio
        const nuevoUsuario = new Usuario({
            nombre: String(nombre).trim(),
            username: usernameNormalizado,
            email: emailNormalizado,
            rol: 'turista'
        })
        nuevoUsuario.password = await nuevoUsuario.encryptPassword(password)
        const token = nuevoUsuario.createToken()
        await nuevoUsuario.save()

        try {
            await sendMailToRegister(emailNormalizado, token)
        } catch (error) {
            // Si el correo no sale, no dejamos una cuenta que nunca se podrá confirmar
            console.error('Error al enviar el correo de confirmación:', error.message)
            await Usuario.findByIdAndDelete(nuevoUsuario._id)
            return res.status(500).json({ msg: 'No se pudo enviar el correo de confirmación, intenta más tarde' })
        }

        // 3. Respuesta
        res.status(201).json({ msg: 'Revisa tu correo electrónico para confirmar tu cuenta' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

const confirmarEmail = async (req, res) => {
    try {
        const { token } = req.params
        const usuarioBDD = await Usuario.findOne({ token })

        if (!usuarioBDD) {
            return res.status(404).json({ msg: 'El enlace no es válido o la cuenta ya fue confirmada' })
        }

        usuarioBDD.token = null
        usuarioBDD.confirmEmail = true
        await usuarioBDD.save()

        res.status(200).json({ msg: 'Cuenta confirmada, ya puedes iniciar sesión' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

// ================================================================
// Login y perfil (Alejandro)
// ================================================================

const login = async (req, res) => {
    try {
        const { email, password } = req.body || {}

        // 1. Validaciones
        if (!email || !password || !String(email).trim() || !String(password).trim()) {
            return res.status(400).json({ msg: 'Lo sentimos, debes llenar todos los campos' })
        }

        const usuarioBDD = await Usuario.findOne({ email: String(email).trim().toLowerCase() })
        if (!usuarioBDD) {
            return res.status(404).json({ msg: 'Lo sentimos, el usuario no se encuentra registrado' })
        }
        if (!usuarioBDD.status) {
            return res.status(403).json({ msg: 'Lo sentimos, tu cuenta está deshabilitada' })
        }
        if (!usuarioBDD.confirmEmail) {
            return res.status(403).json({ msg: 'Lo sentimos, debes confirmar tu cuenta desde el correo' })
        }

        const passwordOk = await usuarioBDD.matchPassword(String(password))
        if (!passwordOk) {
            return res.status(401).json({ msg: 'Lo sentimos, el password es incorrecto' })
        }

        // 2. Lógica del negocio
        const token = crearTokenJWT(usuarioBDD._id, usuarioBDD.rol)
        const usuario = usuarioBDD.toObject()
        delete usuario.password
        delete usuario.token

        // 3. Respuesta
        res.status(200).json({ token, usuario })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

// verificarToken ya dejó el usuario (sin password) en req.usuario
const perfil = async (req, res) => {
    res.status(200).json(req.usuario)
}

// Actualizar perfil: solo permite cambiar nombre, apellido, teléfono y cédula.
// El correo, el rol y la contraseña no se modifican desde aquí
// (la contraseña tiene su propio endpoint: actualizarPassword).
const actualizarPerfil = async (req, res) => {
    try {
        const { nombre, apellido = '', telefono = '', cedula = '' } = req.body || {}

        // 1. Validaciones
        const nombreLimpio = String(nombre || '').trim()
        const apellidoLimpio = String(apellido || '').trim()
        const telefonoLimpio = String(telefono || '').trim()
        const cedulaLimpia = String(cedula || '').trim()

        if (!nombreLimpio) {
            return res.status(400).json({ msg: 'Lo sentimos, el nombre es obligatorio' })
        }
        if (nombreLimpio.length > 50 || apellidoLimpio.length > 50) {
            return res.status(400).json({ msg: 'Lo sentimos, el nombre y el apellido admiten máximo 50 caracteres' })
        }
        if (telefonoLimpio && !TELEFONO_REGEX.test(telefonoLimpio)) {
            return res.status(400).json({ msg: 'Lo sentimos, el teléfono debe tener el formato 09XXXXXXXX' })
        }
        if (cedulaLimpia && !CEDULA_REGEX.test(cedulaLimpia)) {
            return res.status(400).json({ msg: 'Lo sentimos, la cédula debe tener 10 dígitos' })
        }

        // 2. Lógica del negocio: se actualiza el usuario que viene en el token
        const usuario = await Usuario.findByIdAndUpdate(
            req.usuario._id,
            {
                nombre: nombreLimpio,
                apellido: apellidoLimpio,
                telefono: telefonoLimpio,
                cedula: cedulaLimpia
            },
            { new: true }
        ).select('-password -token')

        // 3. Respuesta
        res.status(200).json({ msg: 'Perfil actualizado correctamente', usuario })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

// Actualizar contraseña (usuario con sesión iniciada): exige la contraseña actual,
// la nueva y su confirmación. El usuario sale del token, nunca del body.
const actualizarPassword = async (req, res) => {
    try {
        const { passwordactual, passwordnuevo, confirmpassword } = req.body || {}

        // 1. Validaciones
        if ([passwordactual, passwordnuevo, confirmpassword].some(campo => !campo || !String(campo).trim())) {
            return res.status(400).json({ msg: 'Lo sentimos, debes llenar todos los campos' })
        }
        if (String(passwordnuevo).length < PASSWORD_MIN) {
            return res.status(400).json({ msg: `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres` })
        }
        if (passwordnuevo !== confirmpassword) {
            return res.status(400).json({ msg: 'Lo sentimos, las contraseñas no coinciden' })
        }

        // verificarToken no trae la contraseña, por eso se consulta de nuevo
        const usuarioBDD = await Usuario.findById(req.usuario._id)
        if (!usuarioBDD) {
            return res.status(404).json({ msg: 'Lo sentimos, el usuario no se encuentra registrado' })
        }

        const passwordOk = await usuarioBDD.matchPassword(String(passwordactual))
        if (!passwordOk) {
            return res.status(401).json({ msg: 'Lo sentimos, la contraseña actual es incorrecta' })
        }
        if (await usuarioBDD.matchPassword(String(passwordnuevo))) {
            return res.status(400).json({ msg: 'Lo sentimos, la nueva contraseña debe ser distinta a la actual' })
        }

        // 2. Lógica del negocio
        usuarioBDD.password = await usuarioBDD.encryptPassword(String(passwordnuevo))
        await usuarioBDD.save()

        // 3. Respuesta
        res.status(200).json({ msg: 'Contraseña actualizada correctamente' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

// ================================================================
// Recuperación de contraseña (Briander)
// ================================================================
const recuperarPassword = async (req, res) => {
    try {
        const { email } = req.body || {}

        // 1. Validaciones
        if (!email || !String(email).trim()) {
            return res.status(400).json({ msg: 'Lo sentimos, debes ingresar tu correo electrónico' })
        }
        const emailNormalizado = String(email).trim().toLowerCase()
        if (!EMAIL_REGEX.test(emailNormalizado)) {
            return res.status(400).json({ msg: 'Lo sentimos, el correo no es válido' })
        }

        const usuarioBDD = await Usuario.findOne({ email: emailNormalizado })
        if (!usuarioBDD) {
            return res.status(404).json({ msg: 'Lo sentimos, el usuario no se encuentra registrado' })
        }
        if (!usuarioBDD.status) {
            return res.status(403).json({ msg: 'Lo sentimos, tu cuenta está deshabilitada' })
        }
        // El campo token también guarda el enlace de confirmación: si la cuenta
        // aún no se confirma, no lo sobrescribimos para no invalidar ese correo.
        if (!usuarioBDD.confirmEmail) {
            return res.status(403).json({ msg: 'Lo sentimos, primero debes confirmar tu cuenta desde el correo de registro' })
        }

        // 2. Lógica del negocio
        const token = usuarioBDD.createToken()
        await usuarioBDD.save()

        try {
            await sendMailToRecoveryPassword(emailNormalizado, token)
        } catch (error) {
            console.error('Error al enviar el correo de recuperación:', error.message)
            usuarioBDD.token = null
            await usuarioBDD.save()
            return res.status(500).json({ msg: 'No se pudo enviar el correo de recuperación, intenta más tarde' })
        }

        // 3. Respuesta
        res.status(200).json({ msg: 'Revisa tu correo electrónico para restablecer tu contraseña' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

const comprobarTokenPassword = async (req, res) => {
    try {
        const { token } = req.params
        const usuarioBDD = await Usuario.findOne({ token })

        if (!usuarioBDD || !usuarioBDD.confirmEmail) {
            return res.status(404).json({ msg: 'El enlace no es válido o ya fue utilizado' })
        }

        res.status(200).json({ msg: 'Token confirmado, ya puedes crear tu nueva contraseña' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

const nuevoPassword = async (req, res) => {
    try {
        const { token } = req.params
        const { password, confirmpassword } = req.body || {}

        // 1. Validaciones
        if (!password || !confirmpassword || !String(password).trim() || !String(confirmpassword).trim()) {
            return res.status(400).json({ msg: 'Lo sentimos, debes llenar todos los campos' })
        }
        if (String(password).length < PASSWORD_MIN) {
            return res.status(400).json({ msg: `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres` })
        }
        if (password !== confirmpassword) {
            return res.status(400).json({ msg: 'Lo sentimos, las contraseñas no coinciden' })
        }

        const usuarioBDD = await Usuario.findOne({ token })
        if (!usuarioBDD || !usuarioBDD.confirmEmail) {
            return res.status(404).json({ msg: 'El enlace no es válido o ya fue utilizado' })
        }

        // 2. Lógica del negocio
        usuarioBDD.password = await usuarioBDD.encryptPassword(String(password))
        usuarioBDD.token = null
        await usuarioBDD.save()

        // 3. Respuesta
        res.status(200).json({ msg: 'Contraseña actualizada, ya puedes iniciar sesión' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}


// ================================================================
// Sprint 2: Gestión de usuarios (solo administrador)
// ================================================================
const registrarUsuario = async (req, res) => {
    try {
        const { nombre, apellido = '', username, email, cedula, telefono, rol } = req.body || {}

        // 1. Validaciones
        if ([nombre, username, email, cedula, telefono].some(campo => !campo || !String(campo).trim())) {
            return res.status(400).json({ msg: 'Lo sentimos, debes llenar todos los campos obligatorios' })
        }

        const emailNormalizado = String(email).trim().toLowerCase()
        const usernameNormalizado = String(username).trim().toLowerCase()

        if (!EMAIL_REGEX.test(emailNormalizado)) {
            return res.status(400).json({ msg: 'Lo sentimos, el correo no es válido' })
        }
        if (!USERNAME_REGEX.test(usernameNormalizado)) {
            return res.status(400).json({ msg: 'El usuario debe tener entre 3 y 20 letras, números o guion bajo' })
        }
        if (!CEDULA_REGEX.test(String(cedula).trim())) {
            return res.status(400).json({ msg: 'Lo sentimos, la cédula debe tener 10 dígitos' })
        }
        if (!TELEFONO_REGEX.test(String(telefono).trim())) {
            return res.status(400).json({ msg: 'Lo sentimos, el teléfono debe tener el formato 09XXXXXXXX' })
        }
        const imagen = req.files?.imagen
        if (imagen && (Array.isArray(imagen) || !imagen.mimetype.startsWith('image/'))) {
            return res.status(400).json({ msg: 'Lo sentimos, sube una sola imagen válida' })
        }
        if (await Usuario.findOne({ email: emailNormalizado })) {
            return res.status(400).json({ msg: 'Lo sentimos, el correo ya se encuentra registrado' })
        }
        if (await Usuario.findOne({ username: usernameNormalizado })) {
            return res.status(400).json({ msg: 'Lo sentimos, ese nombre de usuario ya está en uso' })
        }

        // 2. Lógica del negocio: contraseña temporal y cuenta ya confirmada
        const passwordTemporal = crypto.randomBytes(6).toString('base64url')
        const nuevoUsuario = new Usuario({
            nombre: String(nombre).trim(),
            apellido: String(apellido).trim(),
            username: usernameNormalizado,
            email: emailNormalizado,
            rol: rol === 'admin' ? 'admin' : 'turista',
            cedula: String(cedula).trim(),
            telefono: String(telefono).trim(),
            registradoPor: req.usuario._id,
            confirmEmail: true
        })
        nuevoUsuario.password = await nuevoUsuario.encryptPassword(passwordTemporal)
        if (imagen) {
            const { secure_url, public_id } = await subirImagenCloudinary(imagen.tempFilePath)
            nuevoUsuario.avatar = secure_url
            nuevoUsuario.avatarID = public_id
        }
        await nuevoUsuario.save()

        try {
            await sendMailToNewUser(emailNormalizado, passwordTemporal)
        } catch (error) {
            console.error('Error al enviar las credenciales:', error.message)
            await Usuario.findByIdAndDelete(nuevoUsuario._id)
            if (nuevoUsuario.avatarID) await borrarImagenCloudinary(nuevoUsuario.avatarID)
            return res.status(500).json({ msg: 'No se pudo enviar el correo, el usuario no fue registrado' })
        }

        // 3. Respuesta
        res.status(201).json({ msg: 'Usuario registrado, se enviaron las credenciales a su correo' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: 'Error en el servidor' })
    }
}

export {
    registrarUsuario,
    registro,
    confirmarEmail,
    login,
    perfil,
    actualizarPerfil,
    actualizarPassword,
    recuperarPassword,
    comprobarTokenPassword,
    nuevoPassword
}