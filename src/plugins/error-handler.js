const fp = require('fastify-plugin');
const { sendError } = require('../utils/response');

async function errorHandlerPlugin(fastify) {
  fastify.setErrorHandler((error, request, reply) => {
    if (error.validation) {
      return sendError(
        reply,
        400,
        'Error de validacion en la peticion',
        error.validation.map((v) => ({
          field: v.instancePath || v.params?.missingProperty || 'body',
          message: v.message
        }))
      );
    }

    const statusCode = error.statusCode && error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 500;
    const message = statusCode === 500 ? 'Error interno del servidor' : error.message;

    return sendError(reply, statusCode, message, error.details || null);
  });
}

module.exports = fp(errorHandlerPlugin);
