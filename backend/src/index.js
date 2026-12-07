import app from './server.js';
import connection from './database.js';

// En local conectamos al arrancar para ver el estado de la BDD de inmediato
// (en Vercel no se ejecuta este archivo; ahí conecta el middleware de server.js)
connection().catch(() => {});

app.listen(app.get("port"), () => {
    console.log("Server on")
})
