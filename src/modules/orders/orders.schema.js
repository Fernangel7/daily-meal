const createOrderSchema = {
  body: {
    type: 'object',
    required: ['store_id', 'items'],
    properties: {
      store_id: { type: 'integer' },
      pickup_notes: { type: 'string' },
      items: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['product_id', 'quantity'],
          properties: {
            product_id: { type: 'integer' },
            quantity: { type: 'integer', minimum: 1 },
            special_instructions: { type: 'string' }
          }
        }
      }
    }
  }
};

const listOrdersSchema = {
  querystring: {
    type: 'object',
    properties: {
      store_id: { type: 'integer' },
      status: {
        type: 'string',
        enum: ['PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED']
      },
      active_only: { type: 'integer', enum: [0, 1] }
    }
  }
};

const getOrderByIdSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  }
};

const updateOrderStatusSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    required: ['status'],
    properties: {
      status: {
        type: 'string',
        enum: ['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED']
      },
      note: { type: 'string' },
      cancellation_reason: { type: 'string' }
    }
  }
};

const cancelOrderSchema = {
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
      reason: { type: 'string' }
    }
  }
};

module.exports = {
  createOrderSchema,
  listOrdersSchema,
  getOrderByIdSchema,
  updateOrderStatusSchema,
  cancelOrderSchema
};
