// Requerir módulos
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import routerUsuarios from './routers/usuario_routes.js';
import connection from './database.js';

// Inicializaciones
const app = express();

// Configuraciones
dotenv.config();

// Middlewares
app.use(express.json());
app.use(cors());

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
