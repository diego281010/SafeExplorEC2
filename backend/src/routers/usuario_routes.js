import { Router } from 'express'
import {
    registro,
    confirmarEmail,
    login,
    perfil,
    actualizarPerfil,
    actualizarPassword,
    recuperarPassword,
    comprobarTokenPassword,
    nuevoPassword,
    registrarUsuario
} from '../controllers/usuario_controller.js'

import { verificarToken, esAdmin } from '../middlewares/autenticacion.js'

const router = Router()

// Registro y confirmación de cuenta (Diego)
router.post('/registro', registro)
router.get('/confirmar/:token', confirmarEmail)

// Login y perfil (Alejandro) -> /perfil debe protegerse con verificarToken
router.post('/login', login)
router.get('/perfil', verificarToken, perfil)
router.put('/perfil', verificarToken, actualizarPerfil)
router.put('/perfil/password', verificarToken, actualizarPassword)

// Recuperación de contraseña (Briander)
router.post('/recuperar-password', recuperarPassword)
router.get('/recuperar-password/:token', comprobarTokenPassword)
router.post('/nuevo-password/:token', nuevoPassword)

// Gestión de usuarios - Sprint 2 (solo admin)
router.post('/usuarios', verificarToken, esAdmin, registrarUsuario)

export default router