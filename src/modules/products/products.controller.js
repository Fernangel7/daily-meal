const productsService = require('./products.service');
const storesService = require('../stores/stores.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function listProductsHandler(request, reply) {
  const products = productsService.listProducts(request.query);
  return sendSuccess(reply, 200, 'Productos obtenidos exitosamente', products);
}

async function getProductByIdHandler(request, reply) {
  const { id } = request.params;
  const product = productsService.getProductById(id);
  if (!product) {
    return sendError(reply, 404, 'Producto no encontrado');
  }
  return sendSuccess(reply, 200, 'Producto obtenido exitosamente', product);
}

async function createProductHandler(request, reply) {
  const { store_id } = request.body;
  const currentUser = request.user;

  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para anadir productos a esta tienda');
  }

  const product = productsService.createProduct(request.body);
  return sendSuccess(reply, 201, 'Producto creado exitosamente', product);
}

async function updateProductHandler(request, reply) {
  const productId = Number.parseInt(request.params.id, 10);
  const existing = productsService.getProductById(productId);
  if (!existing) {
    return sendError(reply, 404, 'Producto no encontrado');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar este producto');
  }

  const updated = productsService.updateProduct(productId, request.body);
  return sendSuccess(reply, 200, 'Producto actualizado exitosamente', updated);
}

async function updateStockHandler(request, reply) {
  const productId = Number.parseInt(request.params.id, 10);
  const existing = productsService.getProductById(productId);
  if (!existing) {
    return sendError(reply, 404, 'Producto no encontrado');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar el inventario de este producto');
  }

  const updated = productsService.updateStock(productId, request.body.stock_quantity);
  return sendSuccess(reply, 200, 'Inventario actualizado exitosamente', updated);
}

async function toggleAvailabilityHandler(request, reply) {
  const productId = Number.parseInt(request.params.id, 10);
  const existing = productsService.getProductById(productId);
  if (!existing) {
    return sendError(reply, 404, 'Producto no encontrado');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para modificar la disponibilidad de este producto');
  }

  const updated = productsService.toggleAvailability(productId, request.body.is_available);
  return sendSuccess(reply, 200, 'Disponibilidad del producto actualizada', updated);
}

async function deleteProductHandler(request, reply) {
  const productId = Number.parseInt(request.params.id, 10);
  const existing = productsService.getProductById(productId);
  if (!existing) {
    return sendError(reply, 404, 'Producto no encontrado');
  }

  const currentUser = request.user;
  const isAuthorized = storesService.isUserAuthorizedForStore(currentUser.id, currentUser.role, existing.store_id);
  if (!isAuthorized) {
    return sendError(reply, 403, 'No tiene permisos para eliminar este producto');
  }

  productsService.deleteProduct(productId);
  return sendSuccess(reply, 200, 'Producto eliminado exitosamente');
}

module.exports = {
  listProductsHandler,
  getProductByIdHandler,
  createProductHandler,
  updateProductHandler,
  updateStockHandler,
  toggleAvailabilityHandler,
  deleteProductHandler
};
