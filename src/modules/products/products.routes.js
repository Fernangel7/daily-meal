const controller = require('./products.controller');
const schemas = require('./products.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function productsRoutes(fastify) {
  fastify.get('/', {
    schema: schemas.listProductsSchema,
    handler: controller.listProductsHandler
  });

  fastify.get('/:id', {
    schema: schemas.getProductByIdSchema,
    handler: controller.getProductByIdHandler
  });

  fastify.post('/', {
    schema: schemas.createProductSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.createProductHandler
  });

  fastify.put('/:id', {
    schema: schemas.updateProductSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.updateProductHandler
  });

  fastify.patch('/:id/stock', {
    schema: schemas.updateStockSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.updateStockHandler
  });

  fastify.patch('/:id/availability', {
    schema: schemas.toggleAvailabilitySchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.toggleAvailabilityHandler
  });

  fastify.delete('/:id', {
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.deleteProductHandler
  });
}

module.exports = productsRoutes;
