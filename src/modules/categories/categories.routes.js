const controller = require('./categories.controller');
const schemas = require('./categories.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function categoriesRoutes(fastify) {
  fastify.get('/', {
    schema: schemas.listCategoriesSchema,
    handler: controller.listCategoriesHandler
  });

  fastify.post('/', {
    schema: schemas.createCategorySchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.createCategoryHandler
  });

  fastify.put('/:id', {
    schema: schemas.updateCategorySchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER, ROLES.STORE_STAFF])],
    handler: controller.updateCategoryHandler
  });

  fastify.delete('/:id', {
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN, ROLES.STORE_OWNER])],
    handler: controller.deleteCategoryHandler
  });
}

module.exports = categoriesRoutes;
