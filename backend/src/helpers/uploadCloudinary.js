import { v2 as cloudinary } from 'cloudinary'
import fs from 'node:fs/promises'

// Sube el archivo temporal a Cloudinary y luego lo borra del servidor
const subirImagenCloudinary = async (filePath, folder = 'Usuarios') => {
    try {
        const { secure_url, public_id } = await cloudinary.uploader.upload(filePath, { folder })
        return { secure_url, public_id }
    } finally {
        await fs.unlink(filePath).catch(() => {})
    }
}

const borrarImagenCloudinary = (publicId) => cloudinary.uploader.destroy(publicId)

export { subirImagenCloudinary, borrarImagenCloudinary }
