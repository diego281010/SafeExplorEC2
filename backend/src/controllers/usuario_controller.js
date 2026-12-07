import Usuario from '../models/Usuario.js'
import { sendMailToRegister } from '../config/nodemailer.js'
import { crearTokenJWT } from '../helpers/crearJWT.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/
const PASSWORD_MIN = 6

// ================================================================
// Registro y confirmación de cuenta (Diego)
// ================================================================

const registro = async (req, res) => {
    try {
        const { nombre, username, email, password, rol } = req.body || {}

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
            rol: rol === 'admin' ? 'admin' : 'turista'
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

// ================================================================
// Recuperación de contraseña (Briander)
// ================================================================

const recuperarPassword = async (req, res) => {
    res.status(501).json({ msg: 'Pendiente: recuperar contraseña (Briander)' })
}

const comprobarTokenPassword = async (req, res) => {
    res.status(501).json({ msg: 'Pendiente: comprobar token (Briander)' })
}

const nuevoPassword = async (req, res) => {
    res.status(501).json({ msg: 'Pendiente: nueva contraseña (Briander)' })
}

export {
    registro,
    confirmarEmail,
    login,
    perfil,
    recuperarPassword,
    comprobarTokenPassword,
    nuevoPassword
}
