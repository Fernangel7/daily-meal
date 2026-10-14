const usersService = require('./users.service');
const { sendSuccess, sendError } = require('../../utils/response');
const { ROLES } = require('../../config/constants');

async function listUsersHandler(request, reply) {
  const currentUser = request.user;
  const query = { ...request.query };

  if (currentUser.role === ROLES.CAMPUS_ADMIN) {
    query.campus_id = currentUser.campus_id;
  }

  const users = usersService.listUsers(query);
  return sendSuccess(reply, 200, 'Usuarios obtenidos exitosamente', users);
}

async function getUserByIdHandler(request, reply) {
  const { id } = request.params;
  const user = usersService.getUserById(id);
  if (!user) {
    return sendError(reply, 404, 'Usuario no encontrado');
  }

  const currentUser = request.user;
  if (currentUser.role === ROLES.CAMPUS_ADMIN && user.campus_id !== currentUser.campus_id) {
    return sendError(reply, 403, 'No tiene permisos para ver usuarios de otro campus');
  }

  return sendSuccess(reply, 200, 'Usuario obtenido exitosamente', user);
}

async function createUserHandler(request, reply) {
  const { name, email, password, role, campus_id, phone, student_or_staff_id } = request.body;
  const currentUser = request.user;

  if (currentUser.role === ROLES.CAMPUS_ADMIN) {
    if (role === ROLES.SUPER_ADMIN || role === ROLES.CAMPUS_ADMIN) {
      return sendError(reply, 403, 'Un campus admin no puede crear usuarios de rol administrativo superior');
    }
    if (campus_id && campus_id !== currentUser.campus_id) {
      return sendError(reply, 403, 'Solo puede crear usuarios asociados a su propio campus');
    }
  }

  const existing = usersService.getUserByEmail(email);
  if (existing) {
    return sendError(reply, 409, 'El correo electronico ya esta registrado');
  }

  const targetCampusId = currentUser.role === ROLES.CAMPUS_ADMIN ? currentUser.campus_id : campus_id;
  const user = usersService.createUser({
    name,
    email,
    password,
    role,
    campus_id: targetCampusId,
    phone,
    student_or_staff_id
  });

  return sendSuccess(reply, 201, 'Usuario creado exitosamente', user);
}

async function updateUserHandler(request, reply) {
  const { id } = request.params;
  const existing = usersService.getUserById(id);
  if (!existing) {
    return sendError(reply, 404, 'Usuario no encontrado');
  }

  const currentUser = request.user;
  if (currentUser.role === ROLES.CAMPUS_ADMIN && existing.campus_id !== currentUser.campus_id) {
    return sendError(reply, 403, 'No tiene permisos para modificar usuarios de otro campus');
  }

  const updated = usersService.updateUser(id, request.body);
  return sendSuccess(reply, 200, 'Usuario actualizado exitosamente', updated);
}

module.exports = {
  listUsersHandler,
  getUserByIdHandler,
  createUserHandler,
  updateUserHandler
};
