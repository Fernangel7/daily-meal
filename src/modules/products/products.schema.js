const listProductsSchema = {
  querystring: {
    type: 'object',
    properties: {
      store_id: { type: 'integer' },
      category_id: { type: 'integer' },
      is_available: { type: 'integer' },
      search: { type: 'string' },
      is_vegetarian: { type: 'integer' }
    }
  }
};

const getProductByIdSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  }
};

const createProductSchema = {
  body: {
    type: 'object',
    required: ['store_id', 'category_id', 'name', 'price'],
    properties: {
      store_id: { type: 'integer' },
      category_id: { type: 'integer' },
      name: { type: 'string', minLength: 2 },
      description: { type: 'string' },
      price: { type: 'number', minimum: 0 },
      image_url: { type: 'string' },
      stock_quantity: { type: 'integer', minimum: 0 },
      is_available: { type: 'integer', enum: [0, 1] },
      prep_time_minutes: { type: 'integer', minimum: 1 },
      calories: { type: 'integer' },
      is_vegetarian: { type: 'integer', enum: [0, 1] }
    }
  }
};

const updateProductSchema = {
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
      category_id: { type: 'integer' },
      name: { type: 'string' },
      description: { type: 'string' },
      price: { type: 'number', minimum: 0 },
      image_url: { type: 'string' },
      stock_quantity: { type: 'integer', minimum: 0 },
      is_available: { type: 'integer', enum: [0, 1] },
      prep_time_minutes: { type: 'integer', minimum: 1 },
      calories: { type: 'integer' },
      is_vegetarian: { type: 'integer', enum: [0, 1] }
    }
  }
};

const updateStockSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    required: ['stock_quantity'],
    properties: {
      stock_quantity: { type: 'integer', minimum: 0 }
    }
  }
};

const toggleAvailabilitySchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    required: ['is_available'],
    properties: {
      is_available: { type: 'integer', enum: [0, 1] }
    }
  }
};

module.exports = {
  listProductsSchema,
  getProductByIdSchema,
  createProductSchema,
  updateProductSchema,
  updateStockSchema,
  toggleAvailabilitySchema
};
