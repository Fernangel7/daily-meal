const controller = require('./campuses.controller');
const schemas = require('./campuses.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function campusesRoutes(fastify) {
  fastify.get('/', {
    schema: schemas.listCampusesSchema,
    handler: controller.listCampusesHandler
  });

  fastify.get('/:id', {
    schema: schemas.getCampusByIdSchema,
    handler: controller.getCampusByIdHandler
  });

  fastify.post('/', {
    schema: schemas.createCampusSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN])],
    handler: controller.createCampusHandler
  });

  fastify.put('/:id', {
    schema: schemas.updateCampusSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN])],
    handler: controller.updateCampusHandler
  });
}

module.exports = campusesRoutes;
