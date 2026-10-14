const db = require('../../db/connection');

function listProducts({ store_id, category_id, is_available, search, is_vegetarian }) {
  const conditions = [];
  const params = [];

  if (store_id !== undefined && store_id !== null) {
    conditions.push('p.store_id = ?');
    params.push(store_id);
  }

  if (category_id !== undefined && category_id !== null) {
    conditions.push('p.category_id = ?');
    params.push(category_id);
  }

  if (is_available !== undefined && is_available !== null) {
    conditions.push('p.is_available = ?');
    params.push(is_available);
  }

  if (is_vegetarian !== undefined && is_vegetarian !== null) {
    conditions.push('p.is_vegetarian = ?');
    params.push(is_vegetarian);
  }

  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT 
      p.id,
      p.store_id,
      s.name AS store_name,
      p.category_id,
      c.name AS category_name,
      p.name,
      p.description,
      p.price,
      p.image_url,
      p.stock_quantity,
      p.is_available,
      p.prep_time_minutes,
      p.calories,
      p.is_vegetarian,
      p.created_at,
      p.updated_at
    FROM products p
    JOIN stores s ON p.store_id = s.id
    JOIN categories c ON p.category_id = c.id
    ${whereClause}
    ORDER BY p.name ASC
  `;

  const rows = db.prepare(sql).all(...params);
  return rows.map((r) => ({
    ...r,
    is_available: Boolean(r.is_available) && r.stock_quantity > 0,
    is_vegetarian: Boolean(r.is_vegetarian)
  }));
}

function getProductById(id) {
  const sql = `
    SELECT 
      p.id,
      p.store_id,
      s.name AS store_name,
      p.category_id,
      c.name AS category_name,
      p.name,
      p.description,
      p.price,
      p.image_url,
      p.stock_quantity,
      p.is_available,
      p.prep_time_minutes,
      p.calories,
      p.is_vegetarian,
      p.created_at,
      p.updated_at
    FROM products p
    JOIN stores s ON p.store_id = s.id
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `;

  const product = db.prepare(sql).get(id);
  if (!product) {
    return null;
  }

  return {
    ...product,
    is_available: Boolean(product.is_available) && product.stock_quantity > 0,
    is_vegetarian: Boolean(product.is_vegetarian)
  };
}

function createProduct(data) {
  const stmt = db.prepare(`
    INSERT INTO products (
      store_id, category_id, name, description, price, image_url, 
      stock_quantity, is_available, prep_time_minutes, calories, is_vegetarian
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.store_id,
    data.category_id,
    data.name.trim(),
    data.description || null,
    data.price,
    data.image_url || null,
    data.stock_quantity !== undefined ? data.stock_quantity : 0,
    data.is_available !== undefined ? data.is_available : 1,
    data.prep_time_minutes || 10,
    data.calories || null,
    data.is_vegetarian ? 1 : 0
  );

  return getProductById(result.lastInsertRowid);
}

function updateProduct(id, fields) {
  const allowed = [
    'category_id',
    'name',
    'description',
    'price',
    'image_url',
    'stock_quantity',
    'is_available',
    'prep_time_minutes',
    'calories',
    'is_vegetarian'
  ];

  const updates = [];
  const values = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      values.push(fields[key]);
    }
  }

  if (updates.length === 0) {
    return getProductById(id);
  }

  updates.push("updated_at = datetime('now')");
  values.push(id);

  const sql = `UPDATE products SET ${updates.join(', ')} WHERE id = ?`;
  db.prepare(sql).run(...values);
  return getProductById(id);
}

function updateStock(id, stockQuantity) {
  db.prepare("UPDATE products SET stock_quantity = ?, updated_at = datetime('now') WHERE id = ?").run(stockQuantity, id);
  return getProductById(id);
}

function toggleAvailability(id, isAvailable) {
  db.prepare("UPDATE products SET is_available = ?, updated_at = datetime('now') WHERE id = ?").run(isAvailable ? 1 : 0, id);
  return getProductById(id);
}

function deleteProduct(id) {
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return { success: true };
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateStock,
  toggleAvailability,
  deleteProduct
};
