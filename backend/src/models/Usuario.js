import { Schema, model } from 'mongoose'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

const usuarioSchema = new Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        enum: ['turista', 'admin'],
        default: 'turista'
    },
    apellido: {
        type: String,
        trim: true,
        default: ''
    },
    telefono: {
        type: String,
        trim: true,
        default: ''
    },
    cedula: {
        type: String,
        trim: true,
        default: ''
    },
    avatar: {
        type: String,
        default: ''
    },
    avatarID: {
        type: String,
        default: ''
    },
    registradoPor: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        default: null
    },
    token: {
        type: String,
        default: null
    },
    confirmEmail: {
        type: Boolean,
        default: false
    },
    status: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
})

// Cifrar la contraseña
usuarioSchema.methods.encryptPassword = async function (password) {
    const salt = await bcrypt.genSalt(10)
    return bcrypt.hash(password, salt)
}

// Comparar una contraseña con la guardada en la BDD
usuarioSchema.methods.matchPassword = async function (password) {
    return bcrypt.compare(password, this.password)
}

// Generar un token aleatorio (confirmar cuenta / recuperar contraseña)
usuarioSchema.methods.createToken = function () {
    const tokenGenerado = crypto.randomBytes(20).toString('hex')
    this.token = tokenGenerado
    return tokenGenerado
}

export default model('Usuario', usuarioSchema)
