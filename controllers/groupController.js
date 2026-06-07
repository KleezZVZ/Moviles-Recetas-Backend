const Group = require('../models/Group');
const Recipe = require('../models/Recipe');
const { validationResult } = require('express-validator');

exports.getMyGroups = async (req, res) => {
  try {
    const groups = await Group.findByUser(req.user.id);
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo grupos' });
  }
};

exports.getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    if (group.user_id !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para ver este grupo' });
    }

    res.json(group);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo grupo' });
  }
};

exports.createGroup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;

    const groupData = {
      name,
      description,
      user_id: req.user.id
    };

    const group = await Group.create(groupData);
    res.status(201).json({ message: 'Grupo creado', group });
  } catch (error) {
    res.status(500).json({ error: 'Error creando grupo' });
  }
};

exports.updateGroup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, description } = req.body;

    // Verificar si el grupo existe y pertenece al usuario
    const existingGroup = await Group.findById(req.params.id);
    if (!existingGroup) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    if (existingGroup.user_id !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para editar este grupo' });
    }

    const updateData = { name, description };
    const group = await Group.update(req.params.id, updateData);
    res.json({ message: 'Grupo actualizado', group });
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando grupo' });
  }
};

exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    if (group.user_id !== req.user.id) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este grupo' });
    }

    // Contar recetas en el grupo para informar al usuario
    const recipeCount = group.recipe_ids ? group.recipe_ids.filter(id => id !== null).length : 0;

    await Group.delete(req.params.id);
    res.json({ 
      message: 'Grupo eliminado', 
      info: `Se eliminaron ${recipeCount} recetas asociadas al grupo` 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error eliminando grupo' });
  }
};