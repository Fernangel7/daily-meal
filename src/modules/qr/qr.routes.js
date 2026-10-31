const controller = require('./qr.controller');
const schemas = require('./qr.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function qrRoutes(fastify) {
  fastify.post('/inspect', {
    schema: schemas.inspectQrSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.inspectQrHandler
  });

  fastify.post('/redeem', {
    schema: schemas.redeemQrSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.redeemQrHandler
  });
}

module.exports = qrRoutes;
