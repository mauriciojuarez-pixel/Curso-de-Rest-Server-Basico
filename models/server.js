const express = require('express');
const cors = require('cors');
const { dbConnection } = require('../database/config');

class Server {
    constructor() {
        this.app = express();
        // define el puerto
        this.port = process.env.PORT || 3000;

        this.usuariosPath = '/api/usuarios';
        this.authPath = '/api/auth';

        // llamada a conectarDB
        this.conectarDB();

        // Middlewares
        this.middlewares();

        // Rutas de la aplicación
        this.routes();
    }


    async conectarDB() {
        await dbConnection();
    }

    // Aquí se definen los middlewares
    middlewares() {
        // CORS
        this.app.use(cors());

        // Lectura y parseo del body
        this.app.use(express.json());

        // Directorio público
        this.app.use(express.static('public'));
    }

    // Rutas
    routes() {
        this.app.use(this.authPath, require('../routes/auth'));
        this.app.use(this.usuariosPath, require('../routes/usuarios'));
    }


    // Método para levantar el servidor
    listen() {
        this.app.listen(this.port, () => {
            console.log('Servidor corriendo en puerto', this.port);
        });
    }
}
this.port = process.env.PORT || 3000;

module.exports = Server;
