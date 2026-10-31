const db = require('../../db/connection');

function getStoreMetrics(storeId) {
  const store = db.prepare('SELECT id, name, prep_time_avg_minutes FROM stores WHERE id = ?').get(storeId);
  if (!store) {
    return null;
  }

  const todayOrders = db.prepare(`
    SELECT 
      COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total_amount ELSE 0 END), 0) AS total_revenue
    FROM orders
    WHERE store_id = ? AND date(created_at) = date('now')
  `).get(storeId);

  const statusBreakdown = db.prepare(`
    SELECT status, COUNT(*) AS count
    FROM orders
    WHERE store_id = ?
    GROUP BY status
  `).all(storeId);

  const statusMap = {
    PENDING: 0,
    ACCEPTED: 0,
    PREPARING: 0,
    READY_FOR_PICKUP: 0,
    COMPLETED: 0,
    CANCELLED: 0
  };

  for (const row of statusBreakdown) {
    statusMap[row.status] = row.count;
  }

  const topProducts = db.prepare(`
    SELECT 
      p.id,
      p.name,
      SUM(oi.quantity) AS units_sold,
      SUM(oi.subtotal) AS total_sales
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN products p ON oi.product_id = p.id
    WHERE o.store_id = ? AND o.status = 'COMPLETED'
    GROUP BY p.id
    ORDER BY units_sold DESC
    LIMIT 5
  `).all(storeId);

  const lowStock = db.prepare(`
    SELECT id, name, stock_quantity, is_available
    FROM products
    WHERE store_id = ? AND stock_quantity <= 5
    ORDER BY stock_quantity ASC
  `).all(storeId);

  const ratingData = db.prepare(`
    SELECT 
      COALESCE(ROUND(AVG(rating), 1), 0.0) AS average_rating,
      COUNT(*) AS total_reviews
    FROM reviews
    WHERE store_id = ?
  `).get(storeId);

  return {
    store_id: store.id,
    store_name: store.name,
    today: {
      orders_count: todayOrders.total_orders,
      revenue: todayOrders.total_revenue
    },
    status_breakdown: statusMap,
    top_selling_products: topProducts,
    low_stock_alerts: lowStock,
    ratings: ratingData
  };
}

function getSystemMetrics(campusId = null) {
  const campusFilter = campusId ? 'WHERE campus_id = ?' : '';
  const storeCampusFilter = campusId ? 'WHERE s.campus_id = ?' : '';
  const orderCampusFilter = campusId ? 'WHERE s.campus_id = ?' : '';
  const params = campusId ? [campusId] : [];

  const storesCount = db.prepare(`
    SELECT 
      COUNT(*) AS total_stores,
      COALESCE(SUM(CASE WHEN is_open = 1 THEN 1 ELSE 0 END), 0) AS open_stores
    FROM stores
    ${campusFilter}
  `).get(...params);

  const consumersCount = db.prepare(`
    SELECT COUNT(*) AS total_consumers
    FROM users
    WHERE role = 'CONSUMER' ${campusId ? 'AND campus_id = ?' : ''}
  `).get(...params);

  const ordersData = db.prepare(`
    SELECT 
      COUNT(o.id) AS total_orders,
      COALESCE(SUM(CASE WHEN o.status != 'CANCELLED' THEN o.total_amount ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN o.status IN ('PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP') THEN 1 ELSE 0 END), 0) AS active_orders
    FROM orders o
    JOIN stores s ON o.store_id = s.id
    ${orderCampusFilter}
  `).get(...params);

  const topStores = db.prepare(`
    SELECT 
      s.id,
      s.name,
      c.name AS campus_name,
      COUNT(o.id) AS orders_count,
      COALESCE(SUM(CASE WHEN o.status = 'COMPLETED' THEN o.total_amount ELSE 0 END), 0) AS completed_revenue
    FROM stores s
    JOIN campuses c ON s.campus_id = c.id
    LEFT JOIN orders o ON s.id = o.store_id
    ${storeCampusFilter}
    GROUP BY s.id
    ORDER BY orders_count DESC
    LIMIT 5
  `).all(...params);

  return {
    stores: storesCount,
    consumers: consumersCount.total_consumers,
    orders: ordersData,
    top_stores: topStores
  };
}

module.exports = {
  getStoreMetrics,
  getSystemMetrics
};
