const db = require('../../db/connection');
const { isStoreOpenNow } = require('../../utils/time');

function listStores({ campus_id, is_open, search }) {
  const conditions = [];
  const params = [];

  if (campus_id !== undefined && campus_id !== null) {
    conditions.push('s.campus_id = ?');
    params.push(campus_id);
  }

  if (is_open !== undefined && is_open !== null) {
    conditions.push('s.is_open = ?');
    params.push(is_open);
  }

  if (search) {
    conditions.push('(s.name LIKE ? OR s.description LIKE ? OR s.location_details LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT 
      s.id,
      s.campus_id,
      c.name AS campus_name,
      s.owner_id,
      u.name AS owner_name,
      s.name,
      s.slug,
      s.description,
      s.location_details,
      s.banner_image_url,
      s.logo_image_url,
      s.opening_time,
      s.closing_time,
      s.is_open,
      s.prep_time_avg_minutes,
      s.created_at,
      s.updated_at,
      COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS average_rating,
      COUNT(DISTINCT r.id) AS total_reviews,
      (
        SELECT COUNT(*) 
        FROM orders o 
        WHERE o.store_id = s.id AND o.status IN ('PENDING', 'ACCEPTED', 'PREPARING')
      ) AS active_orders_count
    FROM stores s
    JOIN campuses c ON s.campus_id = c.id
    JOIN users u ON s.owner_id = u.id
    LEFT JOIN reviews r ON s.id = r.store_id
    ${whereClause}
    GROUP BY s.id
    ORDER BY s.is_open DESC, s.name ASC
  `;

  const rows = db.prepare(sql).all(...params);

  return rows.map((store) => {
    const isScheduleOpen = isStoreOpenNow(store.opening_time, store.closing_time);
    const operatesNow = Boolean(store.is_open) && isScheduleOpen;
    return {
      ...store,
      is_open: Boolean(store.is_open),
      is_currently_operating: operatesNow
    };
  });
}

function getStoreById(id) {
  const sql = `
    SELECT 
      s.id,
      s.campus_id,
      c.name AS campus_name,
      s.owner_id,
      u.name AS owner_name,
      s.name,
      s.slug,
      s.description,
      s.location_details,
      s.banner_image_url,
      s.logo_image_url,
      s.opening_time,
      s.closing_time,
      s.is_open,
      s.prep_time_avg_minutes,
      s.created_at,
      s.updated_at,
      COALESCE(ROUND(AVG(r.rating), 1), 0.0) AS average_rating,
      COUNT(DISTINCT r.id) AS total_reviews,
      (
        SELECT COUNT(*) 
        FROM orders o 
        WHERE o.store_id = s.id AND o.status IN ('PENDING', 'ACCEPTED', 'PREPARING')
      ) AS active_orders_count
    FROM stores s
    JOIN campuses c ON s.campus_id = c.id
    JOIN users u ON s.owner_id = u.id
    LEFT JOIN reviews r ON s.id = r.store_id
    WHERE s.id = ?
    GROUP BY s.id
  `;

  const store = db.prepare(sql).get(id);
  if (!store) {
    return null;
  }

  const isScheduleOpen = isStoreOpenNow(store.opening_time, store.closing_time);
  return {
    ...store,
    is_open: Boolean(store.is_open),
    is_currently_operating: Boolean(store.is_open) && isScheduleOpen
  };
}

function getStoreBySlug(slug) {
  const row = db.prepare('SELECT id FROM stores WHERE slug = ?').get(slug);
  if (!row) {
    return null;
  }
  return getStoreById(row.id);
}

function getStoreMenu(storeId) {
  const store = getStoreById(storeId);
  if (!store) {
    return null;
  }

  const categories = db.prepare(`
    SELECT id, name, sort_order 
    FROM categories 
    WHERE store_id = ? 
    ORDER BY sort_order ASC, name ASC
  `).all(storeId);

  const products = db.prepare(`
    SELECT 
      id,
      category_id,
      name,
      description,
      price,
      image_url,
      stock_quantity,
      is_available,
      prep_time_minutes,
      calories,
      is_vegetarian
    FROM products
    WHERE store_id = ?
    ORDER BY name ASC
  `).all(storeId);

  const menu = categories.map((cat) => {
    return {
      ...cat,
      products: products
        .filter((p) => p.category_id === cat.id)
        .map((p) => ({
          ...p,
          is_available: Boolean(p.is_available) && p.stock_quantity > 0,
          is_vegetarian: Boolean(p.is_vegetarian)
        }))
    };
  });

  return {
    store,
    categories: menu
  };
}

function createStore(data) {
  const stmt = db.prepare(`
    INSERT INTO stores (
      campus_id, owner_id, name, slug, description, location_details, 
      banner_image_url, logo_image_url, opening_time, closing_time, 
      is_open, prep_time_avg_minutes
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.campus_id,
    data.owner_id,
    data.name.trim(),
    data.slug.toLowerCase().trim(),
    data.description || null,
    data.location_details.trim(),
    data.banner_image_url || null,
    data.logo_image_url || null,
    data.opening_time,
    data.closing_time,
    data.is_open !== undefined ? data.is_open : 1,
    data.prep_time_avg_minutes || 15
  );

  return getStoreById(result.lastInsertRowid);
}

function updateStore(id, fields) {
  const allowed = [
    'name',
    'description',
    'location_details',
    'banner_image_url',
    'logo_image_url',
    'opening_time',
    'closing_time',
    'is_open',
    'prep_time_avg_minutes'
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
    return getStoreById(id);
  }

  updates.push("updated_at = datetime('now')");
  values.push(id);

  const sql = `UPDATE stores SET ${updates.join(', ')} WHERE id = ?`;
  db.prepare(sql).run(...values);
  return getStoreById(id);
}

function toggleStoreStatus(id, isOpen) {
  db.prepare("UPDATE stores SET is_open = ?, updated_at = datetime('now') WHERE id = ?").run(isOpen ? 1 : 0, id);
  return getStoreById(id);
}

function addStaffMember(storeId, userId) {
  const stmt = db.prepare('INSERT OR IGNORE INTO store_staff (store_id, user_id) VALUES (?, ?)');
  stmt.run(storeId, userId);

  return db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, ss.created_at AS assigned_at
    FROM store_staff ss
    JOIN users u ON ss.user_id = u.id
    WHERE ss.store_id = ?
  `).all(storeId);
}

function removeStaffMember(storeId, userId) {
  db.prepare('DELETE FROM store_staff WHERE store_id = ? AND user_id = ?').run(storeId, userId);
  return { success: true };
}

function getStoreStaff(storeId) {
  return db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, ss.created_at AS assigned_at
    FROM store_staff ss
    JOIN users u ON ss.user_id = u.id
    WHERE ss.store_id = ?
  `).all(storeId);
}

function isUserAuthorizedForStore(userId, userRole, storeId) {
  if (userRole === 'SUPER_ADMIN') {
    return true;
  }

  const store = db.prepare('SELECT campus_id, owner_id FROM stores WHERE id = ?').get(storeId);
  if (!store) {
    return false;
  }

  if (userRole === 'CAMPUS_ADMIN') {
    const admin = db.prepare('SELECT campus_id FROM users WHERE id = ?').get(userId);
    return admin && admin.campus_id === store.campus_id;
  }

  if (userRole === 'STORE_OWNER') {
    return store.owner_id === userId;
  }

  if (userRole === 'STORE_STAFF') {
    const staff = db.prepare('SELECT id FROM store_staff WHERE store_id = ? AND user_id = ?').get(storeId, userId);
    return Boolean(staff);
  }

  return false;
}

module.exports = {
  listStores,
  getStoreById,
  getStoreBySlug,
  getStoreMenu,
  createStore,
  updateStore,
  toggleStoreStatus,
  addStaffMember,
  removeStaffMember,
  getStoreStaff,
  isUserAuthorizedForStore
};
