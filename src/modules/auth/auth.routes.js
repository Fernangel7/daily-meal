const controller = require('./auth.controller');
const schemas = require('./auth.schema');

async function authRoutes(fastify) {
  fastify.post('/login', {
    schema: schemas.loginSchema,
    handler: controller.loginHandler
  });

  fastify.post('/register', {
    schema: schemas.registerSchema,
    handler: controller.registerHandler
  });

  fastify.get('/me', {
    preHandler: [fastify.authenticate],
    handler: controller.meHandler
  });

  fastify.put('/change-password', {
    schema: schemas.changePasswordSchema,
    preHandler: [fastify.authenticate],
    handler: controller.changePasswordHandler
  });
}

module.exports = authRoutes;
