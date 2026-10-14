const campusesService = require('./campuses.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function listCampusesHandler(request, reply) {
  const list = campusesService.getAllCampuses();
  return sendSuccess(reply, 200, 'Campuses obtenidos exitosamente', list);
}

async function getCampusByIdHandler(request, reply) {
  const { id } = request.params;
  const campus = campusesService.getCampusById(id);
  if (!campus) {
    return sendError(reply, 404, 'Campus no encontrado');
  }
  return sendSuccess(reply, 200, 'Campus obtenido exitosamente', campus);
}

async function createCampusHandler(request, reply) {
  const { name, code, address, city } = request.body;
  const existing = campusesService.getCampusByCode(code.toUpperCase());
  if (existing) {
    return sendError(reply, 409, 'El codigo de campus ya se encuentra registrado');
  }
  const created = campusesService.createCampus({ name, code, address, city });
  return sendSuccess(reply, 201, 'Campus creado exitosamente', created);
}

async function updateCampusHandler(request, reply) {
  const { id } = request.params;
  const existing = campusesService.getCampusById(id);
  if (!existing) {
    return sendError(reply, 404, 'Campus no encontrado');
  }
  if (request.body.code && request.body.code.toUpperCase() !== existing.code) {
    const codeCheck = campusesService.getCampusByCode(request.body.code.toUpperCase());
    if (codeCheck) {
      return sendError(reply, 409, 'El codigo de campus ya se encuentra registrado');
    }
  }
  const updated = campusesService.updateCampus(id, request.body);
  return sendSuccess(reply, 200, 'Campus actualizado exitosamente', updated);
}

module.exports = {
  listCampusesHandler,
  getCampusByIdHandler,
  createCampusHandler,
  updateCampusHandler
};
