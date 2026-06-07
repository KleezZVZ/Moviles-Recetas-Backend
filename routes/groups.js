const express = require('express');
const { body } = require('express-validator');
const groupController = require('../controllers/groupController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validaciones
const groupValidation = [
  body('name').notEmpty().withMessage('El nombre del grupo es requerido')
];

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas
router.get('/', groupController.getMyGroups);
router.get('/:id', groupController.getGroupById);
router.post('/', groupValidation, groupController.createGroup);
router.put('/:id', groupValidation, groupController.updateGroup);
router.delete('/:id', groupController.deleteGroup);

module.exports = router;