import nodemailer from 'nodemailer'

// El transporter se crea al enviar (no al importar) porque dotenv.config()
// se ejecuta en server.js después de que se cargan los imports.
const crearTransporter = () => nodemailer.createTransport({
    host: process.env.HOST_MAILTRAP,
    port: Number(process.env.PORT_MAILTRAP),
    auth: {
        user: process.env.USER_MAILTRAP,
        pass: process.env.PASS_MAILTRAP
    }
})

const plantilla = (titulo, mensaje, textoBoton, link) => `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #701B23; margin-top: 0;">SafeExplorEC</h2>
        <h3>${titulo}</h3>
        <p>${mensaje}</p>
        <p style="text-align: center; margin: 28px 0;">
            <a href="${link}" style="background: #701B23; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none;">${textoBoton}</a>
        </p>
        <p style="font-size: 12px; color: #777;">Si el botón no funciona, copia este enlace en tu navegador:<br>${link}</p>
        <hr style="border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #777;">Explora Quito con seguridad.</p>
    </div>
`

const sendMailToRegister = async (userMail, token) => {
    const link = `${process.env.URL_FRONTEND}/confirmar/${token}`
    const info = await crearTransporter().sendMail({
        from: process.env.USER_MAILTRAP,
        to: userMail,
        subject: 'SafeExplorEC - Confirma tu cuenta',
        html: plantilla(
            'Bienvenido a SafeExplorEC',
            'Gracias por registrarte. Para activar tu cuenta haz clic en el botón:',
            'Confirmar cuenta',
            link
        )
    })
    console.log('Correo de confirmación enviado:', info.messageId)
}

const sendMailToRecoveryPassword = async (userMail, token) => {
    const link = `${process.env.URL_FRONTEND}/recuperar-password/${token}`
    const info = await crearTransporter().sendMail({
        from: process.env.USER_MAILTRAP,
        to: userMail,
        subject: 'SafeExplorEC - Recupera tu contraseña',
        html: plantilla(
            'Recuperación de contraseña',
            'Recibimos una solicitud para restablecer tu contraseña. Haz clic en el botón para crear una nueva. Si no fuiste tú, ignora este correo.',
            'Restablecer contraseña',
            link
        )
    })
    console.log('Correo de recuperación enviado:', info.messageId)
}

const sendMailToNewUser = async (userMail, password) => {
    const link = `${process.env.URL_FRONTEND}/login`
    const info = await crearTransporter().sendMail({
        from: process.env.USER_MAILTRAP,
        to: userMail,
        subject: 'SafeExplorEC - Tus credenciales de acceso',
        html: plantilla(
            'Tu cuenta ha sido creada',
            `Un administrador te registró. Tu contraseña temporal es: <b>${password}</b><br>Inicia sesión con este correo y cámbiala desde tu perfil.`,
            'Iniciar sesión',
            link
        )
    })
    console.log('Correo de credenciales enviado:', info.messageId)
}

export {
    sendMailToNewUser,
    sendMailToRegister,
    sendMailToRecoveryPassword
}