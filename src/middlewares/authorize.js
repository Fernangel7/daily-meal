const { sendError } = require('../utils/response');

function authorize(allowedRoles = []) {
  return async (request, reply) => {
    const user = request.user;
    if (!user) {
      return sendError(reply, 401, 'Usuario no autenticado');
    }

    if (allowedRoles.length === 0) {
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      return sendError(reply, 403, 'Acceso denegado: permisos insuficientes para este recurso');
    }
  };
}

module.exports = authorize;
