const ordersService = require('./orders.service');
const storesService = require('../stores/stores.service');
const { sendSuccess, sendError } = require('../../utils/response');
const { ROLES } = require('../../config/constants');

async function createOrderHandler(request, reply) {
  const { store_id, items, pickup_notes } = request.body;
  const result = ordersService.createOrder({
    userId: request.user.id,
    storeId: store_id,
    items,
    pickupNotes: pickup_notes
  });

  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  return sendSuccess(reply, 201, 'Pre-orden creada exitosamente', result.order);
}

async function listOrdersHandler(request, reply) {
  const { store_id, status, active_only } = request.query;
  const currentUser = request.user;

  const orders = ordersService.listOrders({
    userId: currentUser.id,
    role: currentUser.role,
    campusId: currentUser.campus_id,
    storeId: store_id ? Number.parseInt(store_id, 10) : undefined,
    status,
    activeOnly: active_only === 1
  });

  return sendSuccess(reply, 200, 'Ordenes obtenidas exitosamente', orders);
}

async function getOrderByIdHandler(request, reply) {
  const orderId = Number.parseInt(request.params.id, 10);
  const order = ordersService.getOrderById(orderId);
  if (!order) {
    return sendError(reply, 404, 'Orden no encontrada');
  }

  const currentUser = request.user;
  if (currentUser.role === ROLES.CONSUMER && order.user_id !== currentUser.id) {
    return sendError(reply, 403, 'No tiene permisos para ver esta orden');
  }

  if (currentUser.role === ROLES.STORE_OWNER || currentUser.role === ROLES.STORE_STAFF) {
    const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, order.store_id);
    if (!isAuthorized) {
      return sendError(reply, 403, 'No tiene permisos para ver ordenes de esta tienda');
    }
  }

  return sendSuccess(reply, 200, 'Detalle de la orden obtenido', order);
}

async function updateOrderStatusHandler(request, reply) {
  const orderId = Number.parseInt(request.params.id, 10);
  const order = ordersService.getOrderById(orderId);
  if (!order) {
    return sendError(reply, 404, 'Orden no encontrada');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, order.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para actualizar ordenes de esta tienda');
  }

  const { status, note, cancellation_reason } = request.body;
  const result = ordersService.updateOrderStatus(orderId, status, currentUser.id, note, cancellation_reason);

  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  return sendSuccess(reply, 200, 'Estado de la orden actualizado', result.order);
}

async function cancelOrderHandler(request, reply) {
  const orderId = Number.parseInt(request.params.id, 10);
  const { reason } = request.body || {};
  const currentUser = request.user;

  const result = ordersService.cancelOrderByConsumer(orderId, currentUser.id, reason);
  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  return sendSuccess(reply, 200, 'Orden cancelada exitosamente', result.order);
}

async function getOrderQrHandler(request, reply) {
  const orderId = Number.parseInt(request.params.id, 10);
  const order = ordersService.getOrderById(orderId);
  if (!order) {
    return sendError(reply, 404, 'Orden no encontrada');
  }

  const currentUser = request.user;
  if (currentUser.role === ROLES.CONSUMER && order.user_id !== currentUser.id) {
    return sendError(reply, 403, 'No tiene permisos para ver el QR de esta orden');
  }

  const qrDetails = await ordersService.getOrderQrDetails(orderId);
  return sendSuccess(reply, 200, 'Codigo QR obtenido exitosamente', qrDetails);
}

module.exports = {
  createOrderHandler,
  listOrdersHandler,
  getOrderByIdHandler,
  updateOrderStatusHandler,
  cancelOrderHandler,
  getOrderQrHandler
};
