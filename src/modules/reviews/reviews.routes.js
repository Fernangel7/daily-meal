const controller = require('./reviews.controller');
const schemas = require('./reviews.schema');
const authorize = require('../../middlewares/authorize');
const { ROLES } = require('../../config/constants');

async function reviewsRoutes(fastify) {
  fastify.post('/', {
    schema: schemas.createReviewSchema,
    preHandler: [fastify.authenticate, authorize([ROLES.CONSUMER])],
    handler: controller.createReviewHandler
  });

  fastify.get('/store/:store_id', {
    schema: schemas.listStoreReviewsSchema,
    handler: controller.listStoreReviewsHandler
  });
}

module.exports = reviewsRoutes;
