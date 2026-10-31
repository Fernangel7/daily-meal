const controller = require('./metrics.controller');
const schemas = require('./metrics.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function metricsRoutes(fastify) {
  fastify.get('/store/:store_id', {
    schema: schemas.getStoreMetricsSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.getStoreMetricsHandler
  });

  fastify.get('/system', {
    schema: schemas.getSystemMetricsSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.getSystemMetricsHandler
  });
}

module.exports = metricsRoutes;
