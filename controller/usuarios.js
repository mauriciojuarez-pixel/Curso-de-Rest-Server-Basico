const { response, request } = require('express');
const bcryptjs = require('bcryptjs');
const Usuario = require('../models/usuario');
const { validationResult } = require('express-validator');


const usuariosGet = async (req = request, res = response) => {
   // const { q, nombre = 'no envia', apikey } = req.query;
   const { limite = 5, desde = 0 } = req.query; // indicamos que vamos a recibir un parámetro: limite, con valor por defecto 5
   const query = { estado: true };

   // Ejecuta ambas promesas en paralelo para optimizar tiempo de respuesta
   const [total, usuarios] = await Promise.all([
       Usuario.countDocuments(query), // retorna total de documentos activos
       Usuario.find(query)            // retorna los usuarios activos
           .skip(Number(desde))
           .limit(Number(limite))
   ]);

   res.json({
       total,
       usuarios
   });

   // Alternativa sin Promise.all:
   /*
   const usuarios = await Usuario.find(query)
       .skip(Number(desde))
       .limit(Number(limite));
   const total = await Usuario.countDocuments(query);
   */
};




const usuariosPut = async(req, res = response) => {
    const { id } = req.params; // params puede traer muchos datos.
    // excluyo password, google y correo (no se actualizan) y todo lo demás lo almaceno en resto
    
    const { _id, password, google, correo, ...resto } = req.body;


    // POR HACER validar id contra la DB

    if (password) {
        // encriptar la contraseña en caso que venga en el body
        const salt = bcryptjs.genSaltSync(); // cantidad de vueltas que hará la encriptación por def. 10
        resto.password = bcryptjs.hashSync(password, salt); // encripta el password
    }

    // actualiza el registro: lo busca por id y actualiza con los valores de resto
    const usuario = await Usuario.findByIdAndUpdate(id, resto, { new: true });

    res.json({
        msg: 'put API - controller',
        usuario
    });
}



const usuariosPost = async(req, res = response) => {
    const errores = validationResult(req);
    if(!errores.isEmpty()){
        return res.status(400).json(errores);
    }
    const {nombre, correo, password, rol} = req.body;
    const usuario = new Usuario({nombre, correo, password, rol});
    //veriificar si existe correo
    const existeEmail = await Usuario.findOne({correo});
    if(existeEmail){
        return res.status(400).json({
            msg: 'El correo ya esta registrado'
        });
    }
    //encritar la contrasena
    const salt = bcryptjs.genSaltSync();//cantidad de vueltas que hara la encriptacion por def.10
    usuario.password = bcryptjs.hashSync(password); //encripta el password
    await usuario.save(); // esto es para grabar en BD
    res.json({
        msg: 'post API - controller',
        usuario
    });
}


const usuariosDelete = async(req, res = response) => {

    const { id } = req.params;
    const uid = req.uid;

    // borrado lógico
    const usuario = await Usuario.findByIdAndUpdate(id, { estado: false });

    // obtener al usuario autenticado (el que hizo la petición)
    const usuarioAutenticado = await Usuario.findById(uid);

    // imprimir el usuario (borrado) y el autenticado
    res.json({
        usuario,
        usuarioAutenticado
    });
}




const usuariosPatch = (req, res = response) => {
    res.json({
        msg: 'patch API - controller'
    });
}

//se exporta un objeto pues van haber muchos
module.exports = {
    usuariosGet,
    usuariosPut,
    usuariosPost,
    usuariosDelete,
    usuariosPatch
}
