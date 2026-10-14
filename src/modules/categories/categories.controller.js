const categoriesService = require('./categories.service');
const storesService = require('../stores/stores.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function listCategoriesHandler(request, reply) {
  const storeId = Number.parseInt(request.query.store_id, 10);
  const categories = categoriesService.listCategoriesByStore(storeId);
  return sendSuccess(reply, 200, 'Categorias obtenidas exitosamente', categories);
}

async function createCategoryHandler(request, reply) {
  const { store_id } = request.body;
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para anadir categorias a esta tienda');
  }

  const category = categoriesService.createCategory(request.body);
  return sendSuccess(reply, 201, 'Categoria creada exitosamente', category);
}

async function updateCategoryHandler(request, reply) {
  const categoryId = Number.parseInt(request.params.id, 10);
  const existing = categoriesService.getCategoryById(categoryId);
  if (!existing) {
    return sendError(reply, 404, 'Categoria no encontrada');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar esta categoria');
  }

  const updated = categoriesService.updateCategory(categoryId, request.body);
  return sendSuccess(reply, 200, 'Categoria actualizada exitosamente', updated);
}

async function deleteCategoryHandler(request, reply) {
  const categoryId = Number.parseInt(request.params.id, 10);
  const existing = categoriesService.getCategoryById(categoryId);
  if (!existing) {
    return sendError(reply, 404, 'Categoria no encontrada');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para eliminar esta categoria');
  }

  categoriesService.deleteCategory(categoryId);
  return sendSuccess(reply, 200, 'Categoria eliminada exitosamente');
}

module.exports = {
  listCategoriesHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler
};
