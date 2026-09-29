const fp = require('fastify-plugin');
const fastifyCors = require('@fastify/cors');
const env = require('../config/env');

async function corsPlugin(fastify) {
  await fastify.register(fastifyCors, {
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  });
}

module.exports = fp(corsPlugin);
