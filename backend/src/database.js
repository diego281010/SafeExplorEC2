import mongoose from 'mongoose'
import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])

async function connection() {
    try {
        const { connection } = await mongoose.connect(process.env.DATABASE_URL)
        // console.log(await mongoose.connect(process.env.DATABASE_URL))
        console.log(`Database is connected on ${connection.host} - ${connection.port}`)
    } catch (error) {
        console.log(error)
    }
}

export default connection
