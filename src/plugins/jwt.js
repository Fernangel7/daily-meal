const fp = require('fastify-plugin');
const fastifyJwt = require('@fastify/jwt');
const env = require('../config/env');
const { sendError } = require('../utils/response');

async function jwtPlugin(fastify) {
  await fastify.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: '7d'
    }
  });

  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      return sendError(reply, 401, 'Token de autenticacion invalido o expirado', err.message);
    }
  });
}

module.exports = fp(jwtPlugin);
