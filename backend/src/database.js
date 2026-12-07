import mongoose from 'mongoose'
import dns from 'node:dns'

// En algunas redes/PCs con Windows el DNS local rechaza la consulta SRV de
// mongodb+srv (querySrv ECONNREFUSED). En local usamos DNS públicos; en Vercel no
// hace falta y no tocamos su DNS.
if (!process.env.VERCEL) dns.setServers(['8.8.8.8', '1.1.1.1'])

// Promesa de conexión compartida: se reutiliza entre peticiones y se reinicia si falla.
// En Vercel (serverless) la función se congela entre peticiones, así que la conexión
// debe abrirse y esperarse DENTRO de una petición, no al cargar el módulo.
let conexion = null

async function connection() {
    if (mongoose.connection.readyState === 1) return mongoose.connection

    if (!conexion) {
        conexion = mongoose.connect(process.env.DATABASE_URL)
            .then(({ connection }) => {
                console.log(`Database is connected on ${connection.host} - ${connection.port}`)
                return connection
            })
            .catch((error) => {
                conexion = null // la próxima petición vuelve a intentarlo
                console.log(error)
                // console.log no muestra el detalle de cada servidor; aquí está el motivo real del fallo
                for (const [host, server] of error.reason?.servers ?? []) {
                    const e = server.error
                    console.log(`[mongo] ${host} -> ${e ? `${e.name}: ${e.message}${e.cause ? ` | causa: ${e.cause.code ?? ''} ${e.cause.message}` : ''}` : `sin error registrado (estado: ${server.type})`}`)
                }
                throw error
            })
    }

    return conexion
}

export default connection
