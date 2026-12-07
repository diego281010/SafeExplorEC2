import jwt from 'jsonwebtoken'

// Firma un JWT con { id, rol } que expira en 1 día
const crearTokenJWT = (id, rol) => {
    return jwt.sign({ id, rol }, process.env.JWT_SECRET, { expiresIn: '1d' })
}

export { crearTokenJWT }