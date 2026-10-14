const authService = require('./auth.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function loginHandler(request, reply) {
  const { email, password } = request.body;
  const result = authService.authenticateUser(email, password);

  if (result.error) {
    return sendError(reply, 401, result.error);
  }

  const token = await reply.jwtSign({
    id: result.user.id,
    email: result.user.email,
    role: result.user.role,
    campus_id: result.user.campus_id,
    name: result.user.name
  });

  const fullContext = authService.getUserContext(result.user.id);

  return sendSuccess(reply, 200, 'Inicio de sesion exitoso', {
    token,
    user: fullContext
  });
}

async function registerHandler(request, reply) {
  const result = authService.registerConsumer(request.body);
  if (result.error) {
    return sendError(reply, 409, result.error);
  }

  const token = await reply.jwtSign({
    id: result.user.id,
    email: result.user.email,
    role: result.user.role,
    campus_id: result.user.campus_id,
    name: result.user.name
  });

  return sendSuccess(reply, 201, 'Registro de usuario exitoso', {
    token,
    user: result.user
  });
}

async function meHandler(request, reply) {
  const user = authService.getUserContext(request.user.id);
  if (!user) {
    return sendError(reply, 404, 'Usuario no encontrado');
  }
  return sendSuccess(reply, 200, 'Perfil de usuario obtenido', user);
}

async function changePasswordHandler(request, reply) {
  const { current_password, new_password } = request.body;
  const result = authService.changePassword(request.user.id, current_password, new_password);

  if (result.error) {
    return sendError(reply, 400, result.error);
  }

  return sendSuccess(reply, 200, 'Contrasena actualizada exitosamente');
}

module.exports = {
  loginHandler,
  registerHandler,
  meHandler,
  changePasswordHandler
};
