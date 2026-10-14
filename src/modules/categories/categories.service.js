const db = require('../../db/connection');

function listCategoriesByStore(storeId) {
  return db.prepare(`
    SELECT 
      c.id, 
      c.store_id, 
      c.name, 
      c.sort_order, 
      c.created_at,
      COUNT(p.id) AS products_count
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id
    WHERE c.store_id = ?
    GROUP BY c.id
    ORDER BY c.sort_order ASC, c.name ASC
  `).all(storeId);
}

function getCategoryById(id) {
  return db.prepare('SELECT id, store_id, name, sort_order, created_at FROM categories WHERE id = ?').get(id);
}

function createCategory({ store_id, name, sort_order = 0 }) {
  const stmt = db.prepare('INSERT INTO categories (store_id, name, sort_order) VALUES (?, ?, ?)');
  const result = stmt.run(store_id, name.trim(), sort_order);
  return getCategoryById(result.lastInsertRowid);
}

function updateCategory(id, fields) {
  const allowed = ['name', 'sort_order'];
  const updates = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }

  if (updates.length === 0) {
    return getCategoryById(id);
  }

  values.push(id);
  const sql = `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`;
  db.prepare(sql).run(...values);
  return getCategoryById(id);
}

function deleteCategory(id) {
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return { success: true };
}

module.exports = {
  listCategoriesByStore,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
