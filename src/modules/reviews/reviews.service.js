const db = require('../../db/connection');

function createReview(orderId, userId, rating, comment = null) {
  const order = db.prepare('SELECT id, store_id, user_id, status FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    return { error: 'Orden no encontrada', code: 404 };
  }

  if (order.user_id !== userId) {
    return { error: 'Solo el cliente que realizo la orden puede calificarla', code: 403 };
  }

  if (order.status !== 'COMPLETED') {
    return { error: 'Solo se pueden calificar pedidos que hayan sido completados y entregados', code: 400 };
  }

  const existing = db.prepare('SELECT id FROM reviews WHERE order_id = ?').get(orderId);
  if (existing) {
    return { error: 'Esta orden ya ha sido calificada previamente', code: 409 };
  }

  const stmt = db.prepare(`
    INSERT INTO reviews (order_id, store_id, user_id, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  const result = stmt.run(orderId, order.store_id, userId, rating, comment ? comment.trim() : null);

  const review = db.prepare(`
    SELECT r.id, r.order_id, r.store_id, r.user_id, u.name AS user_name, r.rating, r.comment, r.created_at
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.id = ?
  `).get(result.lastInsertRowid);

  return { review };
}

function listReviewsByStore(storeId) {
  return db.prepare(`
    SELECT 
      r.id,
      r.order_id,
      r.store_id,
      r.user_id,
      u.name AS user_name,
      r.rating,
      r.comment,
      r.created_at
    FROM reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.store_id = ?
    ORDER BY r.id DESC
  `).all(storeId);
}

module.exports = {
  createReview,
  listReviewsByStore
};
