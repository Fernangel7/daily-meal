const storesService = require('./stores.service');
const { sendSuccess, sendError } = require('../../utils/response');
const { ROLES } = require('../../config/constants');

async function listStoresHandler(request, reply) {
  const stores = storesService.listStores(request.query);
  return sendSuccess(reply, 200, 'Tiendas obtenidas exitosamente', stores);
}

async function getStoreHandler(request, reply) {
  const { identifier } = request.params;
  const isNumeric = /^\d+$/.test(identifier);
  const store = isNumeric ? storesService.getStoreById(Number.parseInt(identifier, 10)) : storesService.getStoreBySlug(identifier);

  if (!store) {
    return sendError(reply, 404, 'Tienda no encontrada');
  }

  return sendSuccess(reply, 200, 'Tienda obtenida exitosamente', store);
}

async function getStoreMenuHandler(request, reply) {
  const { id } = request.params;
  const menu = storesService.getStoreMenu(Number.parseInt(id, 10));
  if (!menu) {
    return sendError(reply, 404, 'Tienda no encontrada');
  }
  return sendSuccess(reply, 200, 'Menu de la tienda obtenido exitosamente', menu);
}

async function createStoreHandler(request, reply) {
  const currentUser = request.user;
  const { campus_id, slug } = request.body;

  if (currentUser.role === ROLES.CAMPUS_ADMIN && campus_id !== currentUser.campus_id) {
    return sendError(reply, 403, 'Solo puede crear tiendas en su propio campus asignado');
  }

  const existingSlug = storesService.getStoreBySlug(slug);
  if (existingSlug) {
    return sendError(reply, 409, 'El slug asignado a la tienda ya se encuentra en uso');
  }

  const store = storesService.createStore(request.body);
  return sendSuccess(reply, 201, 'Tienda creada exitosamente', store);
}

async function updateStoreHandler(request, reply) {
  const storeId = Number.parseInt(request.params.id, 10);
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, storeId);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar esta tienda');
  }

  const updated = storesService.updateStore(storeId, request.body);
  return sendSuccess(reply, 200, 'Tienda actualizada exitosamente', updated);
}

async function toggleStoreStatusHandler(request, reply) {
  const storeId = Number.parseInt(request.params.id, 10);
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, storeId);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar el estado de esta tienda');
  }

  const updated = storesService.toggleStoreStatus(storeId, request.body.is_open);
  return sendSuccess(reply, 200, 'Estado operativo de la tienda modificado', updated);
}

async function addStaffHandler(request, reply) {
  const storeId = Number.parseInt(request.params.id, 10);
  const currentUser = request.user;

  if (currentUser.role !== ROLES.SUPER_ADMIN && currentUser.role !== ROLES.STORE_OWNER) {
    return sendError(reply, 403, 'Solo el dueno de la tienda o un super admin pueden gestionar el personal');
  }

  const staff = storesService.addStaffMember(storeId, request.body.user_id);
  return sendSuccess(reply, 201, 'Personal asignado a la tienda', staff);
}

async function removeStaffHandler(request, reply) {
  const storeId = Number.parseInt(request.params.id, 10);
  const userId = Number.parseInt(request.params.userId, 10);
  const currentUser = request.user;

  if (currentUser.role !== ROLES.SUPER_ADMIN && currentUser.role !== ROLES.STORE_OWNER) {
    return sendError(reply, 403, 'Solo el dueno de la tienda o un super admin pueden remover al personal');
  }

  storesService.removeStaffMember(storeId, userId);
  return sendSuccess(reply, 200, 'Personal removido exitosamente');
}

async function getStaffHandler(request, reply) {
  const storeId = Number.parseInt(request.params.id, 10);
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, storeId);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para ver el personal de esta tienda');
  }

  const staff = storesService.getStoreStaff(storeId);
  return sendSuccess(reply, 200, 'Lista de personal de la tienda obtenida', staff);
}

module.exports = {
  listStoresHandler,
  getStoreHandler,
  getStoreMenuHandler,
  createStoreHandler,
  updateStoreHandler,
  toggleStoreStatusHandler,
  addStaffHandler,
  removeStaffHandler,
  getStaffHandler
};
