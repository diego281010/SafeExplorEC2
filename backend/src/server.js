// Requerir módulos
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import os from 'node:os';
import fileUpload from 'express-fileupload';
import { v2 as cloudinary } from 'cloudinary';
import routerUsuarios from './routers/usuario_routes.js';
import connection from './database.js';

// Inicializaciones
const app = express();

// Configuraciones
dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Middlewares
app.use(express.json());
app.use(cors());
app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: os.tmpdir(),
    limits: { fileSize: 2 * 1024 * 1024 },
    abortOnLimit: true,
    responseOnLimit: JSON.stringify({ msg: 'La imagen no debe superar los 2 MB' })
}));

// Variables globales
app.set('port', process.env.PORT || 3000);

// Rutas
app.get('/', (req, res) => res.send('API SafeExplorEC funcionando'));
// Antes de cada ruta de la API se espera la conexión a la BDD (se reutiliza si ya existe).
// Va aquí porque Vercel usa este archivo (el que importa express) como entrada y no ejecuta index.js
const conectarBDD = async (req, res, next) => {
    try {
        await connection();
        next();
    } catch {
        res.status(503).json({ msg: 'No se pudo conectar a la base de datos, intenta de nuevo' });
    }
};
app.use('/api', conectarBDD, routerUsuarios);

// Ruta no encontrada
app.use((req, res) => res.status(404).send('Endpoint no encontrado - 404'));

// Exportar instancia de express por medio de app
export default app;
