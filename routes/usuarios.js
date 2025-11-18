const { Router } = require('express');
const { check } = require('express-validator');
const { esRoleValido, emailExiste, existeUsuarioPorId } = require('../helpers/db-validators');
const { usuariosGet, usuariosPut, usuariosPost, usuariosDelete, usuariosPatch } = require('../controller/usuarios');
const { validarCampos, validarJWT, esAdminRole, tieneRole } = require('../middlewares');

const router = Router();

// Obtener usuarios
router.get('/', usuariosGet);

// Actualizar usuario
router.put('/:id', [
    check('id', 'No es un ID válido').isMongoId(),
    check('id').custom(existeUsuarioPorId),
    check('rol').custom(esRoleValido),
    validarCampos
], usuariosPut);

// Crear usuario
router.post('/', [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('correo', 'El correo no es válido').isEmail(),
    check('password', 'El password es obligatorio y debe tener más de 6 caracteres').isLength({ min: 6 }),
    check('rol').custom(esRoleValido),
    validarCampos
], usuariosPost);

// Eliminar usuario
router.delete('/:id', [
    validarJWT, // primero validar token
    tieneRole('ADMIN_ROLE', 'VENTAS_ROLE'), // roles permitidos
    check('id', 'No es un ID válido').isMongoId(),
    check('id').custom(existeUsuarioPorId),
    validarCampos
], usuariosDelete);

// Patch usuario
router.patch('/', usuariosPatch);

module.exports = router;
