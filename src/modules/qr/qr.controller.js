const qrService = require('./qr.service');
const storesService = require('../stores/stores.service');
const { sendSuccess, sendError } = require('../../utils/response');
const { ROLES } = require('../../config/constants');

async function inspectQrHandler(request, reply) {
  const { qr_token } = request.body;
  const result = qrService.inspectQr(qr_token);

  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  const currentUser = request.user;
  if (currentUser.role === ROLES.STORE_OWNER || currentUser.role === ROLES.STORE_STAFF) {
    const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, result.order.store_id);
    if (!isAuthorized) {
      return sendError(reply, 403, 'No tiene permisos para inspeccionar ordenes de otra tienda');
    }
  }

  return sendSuccess(reply, 200, 'Informacion del pedido inspeccionada con exito', result.order);
}

async function redeemQrHandler(request, reply) {
  const { qr_token, store_id } = request.body;
  const currentUser = request.user;

  let targetStoreId = store_id;
  if (!targetStoreId && (currentUser.role === ROLES.STORE_OWNER || currentUser.role === ROLES.STORE_STAFF)) {
    const context = require('../auth/auth.service').getUserContext(currentUser.id);
    targetStoreId = context?.store?.id;
  }

  if (targetStoreId) {
    const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, targetStoreId);
    if (!isAuthorized) {
      return sendError(reply, 403, 'No tiene permisos para despachar pedidos en esta tienda');
    }
  }

  const result = qrService.redeemQr(qr_token, currentUser.id, targetStoreId);
  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  return sendSuccess(reply, 200, 'Pedido validado y entregado exitosamente mediante QR', result.order);
}

module.exports = {
  inspectQrHandler,
  redeemQrHandler
};
