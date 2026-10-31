const db = require('../../db/connection');
const { generateOrderQrToken, generateQrDataUrl, generateQrSvg } = require('../../utils/qr');
const { calculateEstimatedReadyTime, isStoreOpenNow } = require('../../utils/time');
const { ORDER_STATUS } = require('../../config/constants');

function getOrderNumber() {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `DM-${dateStr}-${randomSuffix}`;
}

function createOrder({ userId, storeId, items, pickupNotes }) {
  const store = db.prepare('SELECT id, name, is_open, opening_time, closing_time, prep_time_avg_minutes FROM stores WHERE id = ?').get(storeId);
  if (!store) {
    return { error: 'La tienda seleccionada no existe', code: 404 };
  }

  if (!store.is_open || !isStoreOpenNow(store.opening_time, store.closing_time)) {
    return { error: 'La tienda no se encuentra disponible u operativa en este horario', code: 400 };
  }

  const productIds = items.map((i) => i.product_id);
  const placeholders = productIds.map(() => '?').join(',');
  const products = db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`).all(...productIds);

  const productMap = new Map();
  for (const p of products) {
    productMap.set(p.id, p);
  }

  let totalAmount = 0;
  let maxProductPrepMinutes = 0;
  const processedItems = [];

  for (const item of items) {
    const product = productMap.get(item.product_id);
    if (!product) {
      return { error: `El producto ID ${item.product_id} no existe`, code: 400 };
    }
    if (product.store_id !== storeId) {
      return { error: `El producto ${product.name} no pertenece a esta tienda`, code: 400 };
    }
    if (!product.is_available) {
      return { error: `El producto ${product.name} no esta disponible actualmente`, code: 400 };
    }
    if (product.stock_quantity < item.quantity) {
      return {
        error: `Inventario insuficiente para ${product.name}. Stock actual: ${product.stock_quantity}`,
        code: 400
      };
    }

    const subtotal = product.price * item.quantity;
    totalAmount += subtotal;

    if (product.prep_time_minutes > maxProductPrepMinutes) {
      maxProductPrepMinutes = product.prep_time_minutes;
    }

    processedItems.push({
      product_id: product.id,
      product_name: product.name,
      unit_price: product.price,
      quantity: item.quantity,
      subtotal,
      special_instructions: item.special_instructions || null
    });
  }

  const activeOrdersCount = db.prepare(`
    SELECT COUNT(*) as count 
    FROM orders 
    WHERE store_id = ? AND status IN ('PENDING', 'ACCEPTED', 'PREPARING')
  `).get(storeId).count;

  const { estimatedReadyAt } = calculateEstimatedReadyTime(
    store.prep_time_avg_minutes,
    maxProductPrepMinutes,
    activeOrdersCount
  );

  const orderNumber = getOrderNumber();
  const qrToken = generateOrderQrToken();

  const insertTx = db.transaction(() => {
    const insertOrderStmt = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, store_id, status, total_amount, 
        pickup_notes, qr_token, estimated_ready_at
      )
      VALUES (?, ?, ?, 'PENDING', ?, ?, ?, ?)
    `);

    const orderResult = insertOrderStmt.run(
      orderNumber,
      userId,
      storeId,
      totalAmount,
      pickupNotes || null,
      qrToken,
      estimatedReadyAt
    );

    const orderId = orderResult.lastInsertRowid;

    const insertItemStmt = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const decrementStockStmt = db.prepare(`
      UPDATE products 
      SET stock_quantity = stock_quantity - ?, updated_at = datetime('now')
      WHERE id = ?
    `);

    for (const item of processedItems) {
      insertItemStmt.run(
        orderId,
        item.product_id,
        item.product_name,
        item.unit_price,
        item.quantity,
        item.subtotal,
        item.special_instructions
      );
      decrementStockStmt.run(item.quantity, item.product_id);
    }

    db.prepare(`
      INSERT INTO order_status_logs (order_id, previous_status, new_status, changed_by_user_id, note)
      VALUES (?, NULL, 'PENDING', ?, 'Orden creada por el cliente')
    `).run(orderId, userId);

    return orderId;
  });

  const createdOrderId = insertTx();
  return { order: getOrderById(createdOrderId) };
}

function getOrderById(id) {
  const sql = `
    SELECT 
      o.id,
      o.order_number,
      o.user_id,
      u.name AS consumer_name,
      u.email AS consumer_email,
      u.phone AS consumer_phone,
      u.student_or_staff_id,
      o.store_id,
      s.name AS store_name,
      s.location_details AS store_location,
      s.campus_id,
      c.name AS campus_name,
      o.status,
      o.total_amount,
      o.pickup_notes,
      o.qr_token,
      o.estimated_ready_at,
      o.created_at,
      o.accepted_at,
      o.preparing_at,
      o.ready_at,
      o.completed_at,
      o.cancelled_at,
      o.cancellation_reason
    FROM orders o
    JOIN users u ON o.user_id = u.id
    JOIN stores s ON o.store_id = s.id
    JOIN campuses c ON s.campus_id = c.id
    WHERE o.id = ?
  `;

  const order = db.prepare(sql).get(id);
  if (!order) {
    return null;
  }

  const items = db.prepare(`
    SELECT 
      oi.id,
      oi.product_id,
      oi.product_name,
      oi.unit_price,
      oi.quantity,
      oi.subtotal,
      oi.special_instructions,
      p.image_url
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `).all(id);

  const logs = db.prepare(`
    SELECT 
      l.id,
      l.previous_status,
      l.new_status,
      l.note,
      l.created_at,
      u.name AS changed_by_name,
      u.role AS changed_by_role
    FROM order_status_logs l
    LEFT JOIN users u ON l.changed_by_user_id = u.id
    WHERE l.order_id = ?
    ORDER BY l.id ASC
  `).all(id);

  let remainingMinutes = null;
  if (['PENDING', 'ACCEPTED', 'PREPARING'].includes(order.status) && order.estimated_ready_at) {
    const diffMs = new Date(order.estimated_ready_at).getTime() - Date.now();
    remainingMinutes = Math.max(0, Math.ceil(diffMs / (60 * 1000)));
  }

  const review = db.prepare('SELECT id, rating, comment, created_at FROM reviews WHERE order_id = ?').get(id);

  return {
    ...order,
    items,
    logs,
    remaining_minutes: remainingMinutes,
    review: review || null
  };
}

function getOrderByQrToken(qrToken) {
  const row = db.prepare('SELECT id FROM orders WHERE qr_token = ?').get(qrToken);
  if (!row) {
    return null;
  }
  return getOrderById(row.id);
}

function listOrders({ userId, role, campusId, storeId, status, activeOnly }) {
  const conditions = [];
  const params = [];

  if (role === 'CONSUMER') {
    conditions.push('o.user_id = ?');
    params.push(userId);
  } else if (role === 'STORE_OWNER') {
    conditions.push('s.owner_id = ?');
    params.push(userId);
  } else if (role === 'STORE_STAFF') {
    conditions.push('o.store_id IN (SELECT store_id FROM store_staff WHERE user_id = ?)');
    params.push(userId);
  } else if (role === 'CAMPUS_ADMIN') {
    conditions.push('s.campus_id = ?');
    params.push(campusId);
  }

  if (storeId) {
    conditions.push('o.store_id = ?');
    params.push(storeId);
  }

  if (status) {
    conditions.push('o.status = ?');
    params.push(status);
  }

  if (activeOnly) {
    conditions.push("o.status IN ('PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP')");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT 
      o.id,
      o.order_number,
      o.user_id,
      u.name AS consumer_name,
      o.store_id,
      s.name AS store_name,
      o.status,
      o.total_amount,
      o.qr_token,
      o.estimated_ready_at,
      o.created_at,
      o.completed_at,
      (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) AS total_items_count
    FROM orders o
    JOIN users u ON o.user_id = u.id
    JOIN stores s ON o.store_id = s.id
    ${whereClause}
    ORDER BY o.id DESC
  `;

  return db.prepare(sql).all(...params);
}

function updateOrderStatus(orderId, newStatus, changedByUserId, note = null, cancellationReason = null) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    return { error: 'Orden no encontrada', code: 404 };
  }

  const validTransitions = {
    PENDING: ['ACCEPTED', 'CANCELLED'],
    ACCEPTED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
    READY_FOR_PICKUP: ['COMPLETED', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: []
  };

  if (!validTransitions[order.status].includes(newStatus)) {
    return {
      error: `Transicion de estado invalida: no se puede pasar de ${order.status} a ${newStatus}`,
      code: 400
    };
  }

  const timestampFieldMap = {
    ACCEPTED: 'accepted_at',
    PREPARING: 'preparing_at',
    READY_FOR_PICKUP: 'ready_at',
    COMPLETED: 'completed_at',
    CANCELLED: 'cancelled_at'
  };

  const tsField = timestampFieldMap[newStatus];

  const updateTx = db.transaction(() => {
    let updateSql = `UPDATE orders SET status = ?, ${tsField} = datetime('now')`;
    const params = [newStatus];

    if (newStatus === 'CANCELLED') {
      updateSql += ', cancellation_reason = ?';
      params.push(cancellationReason || 'Cancelacion registrada');

      const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
      const restoreStockStmt = db.prepare(`
        UPDATE products 
        SET stock_quantity = stock_quantity + ?, updated_at = datetime('now')
        WHERE id = ?
      `);
      for (const item of items) {
        restoreStockStmt.run(item.quantity, item.product_id);
      }
    }

    updateSql += ' WHERE id = ?';
    params.push(orderId);
    db.prepare(updateSql).run(...params);

    db.prepare(`
      INSERT INTO order_status_logs (order_id, previous_status, new_status, changed_by_user_id, note)
      VALUES (?, ?, ?, ?, ?)
    `).run(orderId, order.status, newStatus, changedByUserId, note || `Estado actualizado a ${newStatus}`);
  });

  updateTx();
  return { order: getOrderById(orderId) };
}

function cancelOrderByConsumer(orderId, userId, reason = 'Cancelado por el usuario') {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    return { error: 'Orden no encontrada', code: 404 };
  }

  if (order.user_id !== userId) {
    return { error: 'No autorizado para cancelar esta orden', code: 403 };
  }

  if (order.status !== ORDER_STATUS.PENDING) {
    return {
      error: 'La orden ya ha sido aceptada o se encuentra en preparacion y no puede ser cancelada por el cliente',
      code: 400
    };
  }

  return updateOrderStatus(orderId, ORDER_STATUS.CANCELLED, userId, 'Cancelado por el consumidor', reason);
}

async function getOrderQrDetails(orderId) {
  const order = db.prepare('SELECT id, order_number, qr_token, status, store_id FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    return null;
  }

  const qrDataUrl = await generateQrDataUrl(order.qr_token);
  const qrSvg = await generateQrSvg(order.qr_token);

  return {
    order_id: order.id,
    order_number: order.order_number,
    qr_token: order.qr_token,
    status: order.status,
    qr_data_url: qrDataUrl,
    qr_svg: qrSvg
  };
}

function verifyAndRedeemQr(qrToken, staffUserId, storeId) {
  const order = db.prepare('SELECT * FROM orders WHERE qr_token = ?').get(qrToken);
  if (!order) {
    return { error: 'Codigo QR invalido o no encontrado', code: 404 };
  }

  if (storeId && order.store_id !== storeId) {
    return { error: 'El pedido escaneado pertenece a otra tienda universitaria', code: 403 };
  }

  if (order.status === ORDER_STATUS.COMPLETED) {
    return { error: 'Este pedido ya fue entregado previamente', code: 400 };
  }

  if (order.status === ORDER_STATUS.CANCELLED) {
    return { error: 'Este pedido fue cancelado y no puede ser entregado', code: 400 };
  }

  if (!['READY_FOR_PICKUP', 'PREPARING', 'ACCEPTED'].includes(order.status)) {
    return { error: `El pedido no se encuentra listo para entrega (Estado: ${order.status})`, code: 400 };
  }

  if (order.status === ORDER_STATUS.ACCEPTED) {
    updateOrderStatus(order.id, ORDER_STATUS.PREPARING, staffUserId, 'Preparación express para despacho');
    updateOrderStatus(order.id, ORDER_STATUS.READY_FOR_PICKUP, staffUserId, 'Listo para entrega inmediata');
  } else if (order.status === ORDER_STATUS.PREPARING) {
    updateOrderStatus(order.id, ORDER_STATUS.READY_FOR_PICKUP, staffUserId, 'Listo para entrega inmediata');
  }

  return updateOrderStatus(
    order.id,
    ORDER_STATUS.COMPLETED,
    staffUserId,
    'Pedido entregado exitosamente mediante validacion de QR',
    null
  );
}

module.exports = {
  createOrder,
  getOrderById,
  getOrderByQrToken,
  listOrders,
  updateOrderStatus,
  cancelOrderByConsumer,
  getOrderQrDetails,
  verifyAndRedeemQr
};
