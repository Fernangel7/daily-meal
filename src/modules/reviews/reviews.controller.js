const reviewsService = require('./reviews.service');
const { sendSuccess, sendError } = require('../../utils/response');

async function createReviewHandler(request, reply) {
  const { order_id, rating, comment } = request.body;
  const result = reviewsService.createReview(order_id, request.user.id, rating, comment);

  if (result.error) {
    return sendError(reply, result.code, result.error);
  }

  return sendSuccess(reply, 201, 'Calificacion registrada exitosamente', result.review);
}

async function listStoreReviewsHandler(request, reply) {
  const storeId = Number.parseInt(request.params.store_id, 10);
  const reviews = reviewsService.listReviewsByStore(storeId);
  return sendSuccess(reply, 200, 'Calificaciones de la tienda obtenidas exitosamente', reviews);
}

module.exports = {
  createReviewHandler,
  listStoreReviewsHandler
};
