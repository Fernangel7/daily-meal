const controller = require('./orders.controller');
const schemas = require('./orders.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function ordersRoutes(fastify) {
  fastify.post('/', {
    schema: schemas.createOrderSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.CONSUMER, ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.createOrderHandler
  });

  fastify.get('/', {
    schema: schemas.listOrdersSchema,
    preHandler: [fastify.authenticate],
    handler: controller.listOrdersHandler
  });

  fastify.get('/:id', {
    schema: schemas.getOrderByIdSchema,
    preHandler: [fastify.authenticate],
    handler: controller.getOrderByIdHandler
  });

  fastify.patch('/:id/status', {
    schema: schemas.updateOrderStatusSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.updateOrderStatusHandler
  });

  fastify.post('/:id/cancel', {
    schema: schemas.cancelOrderSchema,
    preHandler: [fastify.authenticate],
    handler: controller.cancelOrderHandler
  });

  fastify.get('/:id/qr', {
    preHandler: [fastify.authenticate],
    handler: controller.getOrderQrHandler
  });
}

module.exports = ordersRoutes;
