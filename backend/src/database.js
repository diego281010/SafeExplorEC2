import mongoose from 'mongoose'

async function connection() {
    try {
        const { connection } = await mongoose.connect(process.env.DATABASE_URL)
        // console.log(await mongoose.connect(process.env.DATABASE_URL))
        console.log(`Database is connected on ${connection.host} - ${connection.port}`)
    } catch (error) {
        console.log(error)
        // console.log no muestra el detalle de cada servidor; aquí está el motivo real del fallo
        for (const [host, server] of error.reason?.servers ?? []) {
            const e = server.error
            console.log(`[mongo] ${host} -> ${e ? `${e.name}: ${e.message}${e.cause ? ` | causa: ${e.cause.code ?? ''} ${e.cause.message}` : ''}` : `sin error registrado (estado: ${server.type})`}`)
        }
    }
}

export default connection
