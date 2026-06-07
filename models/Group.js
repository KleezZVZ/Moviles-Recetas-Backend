const { pool } = require('../config/database');

class Group {
  static async create(groupData) {
    const { name, description, user_id } = groupData;
    
    const result = await pool.query(
      'INSERT INTO groups (name, description, user_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, user_id]
    );
    
    return result.rows[0];
  }

  static async findByUser(userId) {
    const result = await pool.query(
      `SELECT g.*, COUNT(rg.recipe_id) as recipe_count
       FROM groups g
       LEFT JOIN recipe_groups rg ON g.id = rg.group_id
       WHERE g.user_id = $1
       GROUP BY g.id
       ORDER BY g.name ASC`,
      [userId]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT g.*, 
              array_agg(r.id) as recipe_ids,
              array_agg(r.title) as recipe_titles
       FROM groups g
       LEFT JOIN recipe_groups rg ON g.id = rg.group_id
       LEFT JOIN recipes r ON rg.recipe_id = r.id
       WHERE g.id = $1
       GROUP BY g.id`,
      [id]
    );
    return result.rows[0];
  }

  static async update(id, updateData) {
    const { name, description } = updateData;
    
    const result = await pool.query(
      'UPDATE groups SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description, id]
    );
    
    return result.rows[0];
  }

  static async delete(id) {
    await pool.query('DELETE FROM groups WHERE id = $1', [id]);
  }
}

module.exports = Group;