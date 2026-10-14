const controller = require('./stores.controller');
const schemas = require('./stores.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function storesRoutes(fastify) {
  fastify.get('/', {
    schema: schemas.listStoresSchema,
    handler: controller.listStoresHandler
  });

  fastify.get('/:identifier', {
    schema: schemas.getStoreSchema,
    handler: controller.getStoreHandler
  });

  fastify.get('/:id/menu', {
    handler: controller.getStoreMenuHandler
  });

  fastify.post('/', {
    schema: schemas.createStoreSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.createStoreHandler
  });

  fastify.put('/:id', {
    schema: schemas.updateStoreSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.updateStoreHandler
  });

  fastify.patch('/:id/status', {
    schema: schemas.toggleStoreStatusSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.toggleStoreStatusHandler
  });

  fastify.get('/:id/staff', {
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.getStaffHandler
  });

  fastify.post('/:id/staff', {
    schema: schemas.addStaffSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.addStaffHandler
  });

  fastify.delete('/:id/staff/:userId', {
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.removeStaffHandler
  });
}

module.exports = storesRoutes;
