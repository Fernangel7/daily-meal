const metricsService = require('./metrics.service');
const storesService = require('../stores/stores.service');
const { sendSuccess, sendError } = require('../../utils/response');
const { ROLES } = require('../../config/constants');

async function getStoreMetricsHandler(request, reply) {
  const storeId = Number.parseInt(request.params.store_id, 10);
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, storeId);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para consultar metricas de esta tienda');
  }

  const metrics = metricsService.getStoreMetrics(storeId);
  if (!metrics) {
    return sendError(reply, 404, 'Tienda no encontrada');
  }

  return sendSuccess(reply, 200, 'Metricas de la tienda obtenidas exitosamente', metrics);
}

async function getSystemMetricsHandler(request, reply) {
  const currentUser = request.user;
  let campusId = request.query.campus_id ? Number.parseInt(request.query.campus_id, 10) : null;

  if (currentUser.role === ROLES.CAMPUS_ADMIN) {
    campusId = currentUser.campus_id;
  }

  const metrics = metricsService.getSystemMetrics(campusId);
  return sendSuccess(reply, 200, 'Metricas del sistema obtenidas exitosamente', metrics);
}

module.exports = {
  getStoreMetricsHandler,
  getSystemMetricsHandler
};
