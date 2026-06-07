const { pool } = require('../config/database');

class Recipe {
  static async create(recipeData) {
    const { title, ingredients, steps, cooking_time, difficulty, image, user_id } = recipeData;
    
    const result = await pool.query(
      `INSERT INTO recipes (title, ingredients, steps, cooking_time, difficulty, image, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [title, JSON.stringify(ingredients), JSON.stringify(steps), cooking_time, difficulty, image, user_id]
    );
    
    return result.rows[0];
  }

  static async findAll(userId = null) {
    let query = `
      SELECT r.*, u.name as user_name, 
             array_agg(DISTINCT g.id) as group_ids,
             array_agg(DISTINCT g.name) as group_names
      FROM recipes r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN recipe_groups rg ON r.id = rg.recipe_id
      LEFT JOIN groups g ON rg.group_id = g.id
    `;
    
    const params = [];
    if (userId) {
      query += ' WHERE r.user_id = $1';
      params.push(userId);
    }
    
    query += ' GROUP BY r.id, u.name ORDER BY r.title ASC';
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name, 
              array_agg(DISTINCT g.id) as group_ids,
              array_agg(DISTINCT g.name) as group_names
       FROM recipes r
       LEFT JOIN users u ON r.user_id = u.id
       LEFT JOIN recipe_groups rg ON r.id = rg.recipe_id
       LEFT JOIN groups g ON rg.group_id = g.id
       WHERE r.id = $1
       GROUP BY r.id, u.name`,
      [id]
    );
    return result.rows[0];
  }

  static async update(id, updateData) {
    const { title, ingredients, steps, cooking_time, difficulty, image } = updateData;
    
    const result = await pool.query(
      `UPDATE recipes 
       SET title = $1, ingredients = $2, steps = $3, cooking_time = $4, difficulty = $5, image = $6 
       WHERE id = $7 
       RETURNING *`,
      [title, JSON.stringify(ingredients), JSON.stringify(steps), cooking_time, difficulty, image, id]
    );
    
    return result.rows[0];
  }

  static async delete(id) {
    await pool.query('DELETE FROM recipes WHERE id = $1', [id]);
  }

  static async existsWithTitle(title, userId, excludeId = null) {
    let query = 'SELECT id FROM recipes WHERE title = $1 AND user_id = $2';
    const params = [title, userId];
    
    if (excludeId) {
      query += ' AND id != $3';
      params.push(excludeId);
    }
    
    const result = await pool.query(query, params);
    return result.rows.length > 0;
  }

  static async addToGroup(recipeId, groupId) {
    await pool.query(
      'INSERT INTO recipe_groups (recipe_id, group_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [recipeId, groupId]
    );
  }

  static async removeFromGroup(recipeId, groupId) {
    await pool.query(
      'DELETE FROM recipe_groups WHERE recipe_id = $1 AND group_id = $2',
      [recipeId, groupId]
    );
  }
}

module.exports = Recipe;