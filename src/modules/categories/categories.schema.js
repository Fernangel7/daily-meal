const listCategoriesSchema = {
  querystring: {
    type: 'object',
    required: ['store_id'],
    properties: {
      store_id: { type: 'integer' }
    }
  }
};

const createCategorySchema = {
  body: {
    type: 'object',
    required: ['store_id', 'name'],
    properties: {
      store_id: { type: 'integer' },
      name: { type: 'string', minLength: 2 },
      sort_order: { type: 'integer' }
    }
  }
};

const updateCategorySchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 2 },
      sort_order: { type: 'integer' }
    }
  }
};

module.exports = {
  listCategoriesSchema,
  createCategorySchema,
  updateCategorySchema
};
