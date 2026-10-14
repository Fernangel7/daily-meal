const controller = require('./users.controller');
const schemas = require('./users.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function usersRoutes(fastify) {
  fastify.get('/', {
    schema: schemas.listUsersSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.listUsersHandler
  });

  fastify.get('/:id', {
    schema: schemas.getUserByIdSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.getUserByIdHandler
  });

  fastify.post('/', {
    schema: schemas.createUserSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.createUserHandler
  });

  fastify.put('/:id', {
    schema: schemas.updateUserSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.SUPER_ADMIN, ROLES.CAMPUS_ADMIN])],
    handler: controller.updateUserHandler
  });
}

module.exports = usersRoutes;
