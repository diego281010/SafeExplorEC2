import jwt from 'jsonwebtoken'
import Usuario from '../models/Usuario.js'

// Lee "Authorization: Bearer <token>", verifica el JWT y deja el usuario en req.usuario
const verificarToken = async (req, res, next) => {
    const { authorization } = req.headers
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({ msg: 'Lo sentimos, debes proporcionar un token' })
    }

    try {
        const token = authorization.split(' ')[1]
        const { id } = jwt.verify(token, process.env.JWT_SECRET)

        const usuario = await Usuario.findById(id).select('-password -token')
        if (!usuario || !usuario.status) {
            return res.status(401).json({ msg: 'Lo sentimos, el usuario no es válido' })
        }

        req.usuario = usuario
        next()
    } catch (error) {
        return res.status(401).json({ msg: 'Token inválido o expirado' })
    }
}

const esAdmin = (req, res, next) => {
    if (req.usuario?.rol !== 'admin') {
        return res.status(403).json({ msg: 'Lo sentimos, solo un administrador puede realizar esta acción' })
    }
    next()
}

export { verificarToken, esAdmin }