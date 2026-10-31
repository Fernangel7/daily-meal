const getStoreMetricsSchema = {
  params: {
    type: 'object',
    required: ['store_id'],
    properties: {
      store_id: { type: 'integer' }
    }
  }
};

const getSystemMetricsSchema = {
  querystring: {
    type: 'object',
    properties: {
      campus_id: { type: 'integer' }
    }
  }
};

module.exports = {
  getStoreMetricsSchema,
  getSystemMetricsSchema
};
