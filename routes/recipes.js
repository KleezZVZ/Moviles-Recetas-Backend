const express = require('express');
const { body } = require('express-validator');
const recipeController = require('../controllers/recipeController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validaciones
const recipeValidation = [
  body('title').notEmpty().withMessage('El título es requerido'),
  body('ingredients').isArray({ min: 1 }).withMessage('Debe tener al menos un ingrediente'),
  body('steps').isArray({ min: 1 }).withMessage('Debe tener al menos un paso')
];

// Todas las rutas requieren autenticación
router.use(auth);

// Rutas
router.get('/', recipeController.getAllRecipes);
router.get('/my-recipes', recipeController.getMyRecipes);
router.get('/:id', recipeController.getRecipeById);
router.post('/', recipeValidation, recipeController.createRecipe);
router.put('/:id', recipeValidation, recipeController.updateRecipe);
router.delete('/:id', recipeController.deleteRecipe);
router.post('/add-to-group', recipeController.addRecipeToGroup);
router.post('/remove-from-group', recipeController.removeRecipeFromGroup);

module.exports = router;