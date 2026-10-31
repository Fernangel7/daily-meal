const createReviewSchema = {
  body: {
    type: 'object',
    required: ['order_id', 'rating'],
    properties: {
      order_id: { type: 'integer' },
      rating: { type: 'integer', minimum: 1, maximum: 5 },
      comment: { type: 'string' }
    }
  }
};

const listStoreReviewsSchema = {
  params: {
    type: 'object',
    required: ['store_id'],
    properties: {
      store_id: { type: 'integer' }
    }
  }
};

module.exports = {
  createReviewSchema,
  listStoreReviewsSchema
};
