const Recipe = require('../models/Recipe');
const { validationResult } = require('express-validator');

exports.getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.findAll();
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo recetas' });
  }
};

exports.getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.findAll(req.user.id);
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo recetas' });
  }
};

exports.getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }
    res.json(recipe);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo receta' });
  }
};

exports.createRecipe = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, ingredients, steps, cooking_time, difficulty, image } = req.body;

    // Verificar si ya existe una receta con el mismo título para este usuario
    const exists = await Recipe.existsWithTitle(title, req.user.id);
    if (exists) {
      return res.status(400).json({ error: 'Ya tienes una receta con ese nombre' });
    }

    const recipeData = {
      title,
      ingredients,
      steps,
      cooking_time,
      difficulty,
      image,
      user_id: req.user.id
    };

    const recipe = await Recipe.create(recipeData);
    res.status(201).json({ message: 'Receta creada', recipe });
  } catch (error) {
    res.status(500).json({ error: 'Error creando receta' });
  }
};

exports.updateRecipe = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, ingredients, steps, cooking_time, difficulty, image } = req.body;

    // Verificar si la receta existe y pertenece al usuario
    const existingRecipe = await Recipe.findById(req.params.id);
    if (!existingRecipe) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }

    if (existingRecipe.user_id !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para editar esta receta' });
    }

    // Verificar título duplicado
    const exists = await Recipe.existsWithTitle(title, req.user.id, req.params.id);
    if (exists) {
      return res.status(400).json({ error: 'Ya tienes una receta con ese nombre' });
    }

    const updateData = {
      title,
      ingredients,
      steps,
      cooking_time,
      difficulty,
      image
    };

    const recipe = await Recipe.update(req.params.id, updateData);
    res.json({ message: 'Receta actualizada', recipe });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando receta' });
  }
};

exports.deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }

    if (recipe.user_id !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar esta receta' });
    }

    await Recipe.delete(req.params.id);
    res.json({ message: 'Receta eliminada' });
  } catch (error) {
    res.status(500).json({ error: 'Error eliminando receta' });
  }
};

exports.addRecipeToGroup = async (req, res) => {
  try {
    const { recipeId, groupId } = req.body;
    
    await Recipe.addToGroup(recipeId, groupId);
    res.json({ message: 'Receta añadida al grupo' });
  } catch (error) {
    res.status(500).json({ error: 'Error añadiendo receta al grupo' });
  }
};

exports.removeRecipeFromGroup = async (req, res) => {
  try {
    const { recipeId, groupId } = req.body;
    
    await Recipe.removeFromGroup(recipeId, groupId);
    res.json({ message: 'Receta removida del grupo' });
  } catch (error) {
    res.status(500).json({ error: 'Error removiendo receta del grupo' });
  }
};