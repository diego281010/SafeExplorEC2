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

// Conexión a la BDD: va aquí y no en index.js porque Vercel usa este archivo
// (el que importa express) como punto de entrada y nunca ejecuta index.js
connection();

// Middlewares
app.use(express.json());
app.use(cors());

// Variables globales
app.set('port', process.env.PORT || 3000);

// Rutas
app.get('/', (req, res) => res.send('API SafeExplorEC funcionando'));
app.use('/api', routerUsuarios);

// Ruta no encontrada
app.use((req, res) => res.status(404).send('Endpoint no encontrado - 404'));

// Exportar instancia de express por medio de app
export default app;
