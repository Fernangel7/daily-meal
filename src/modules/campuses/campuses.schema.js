const listCampusesSchema = {
  response: {
    200: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              name: { type: 'string' },
              code: { type: 'string' },
              address: { type: 'string' },
              city: { type: 'string' },
              created_at: { type: 'string' }
            }
          }
        }
      }
    }
  }
};

const getCampusByIdSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  }
};

const createCampusSchema = {
  body: {
    type: 'object',
    required: ['name', 'code', 'address', 'city'],
    properties: {
      name: { type: 'string', minLength: 2 },
      code: { type: 'string', minLength: 2 },
      address: { type: 'string', minLength: 5 },
      city: { type: 'string', minLength: 2 }
    }
  }
};

const updateCampusSchema = {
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
      name: { type: 'string' },
      code: { type: 'string' },
      address: { type: 'string' },
      city: { type: 'string' }
    }
  }
};

module.exports = {
  listCampusesSchema,
  getCampusByIdSchema,
  createCampusSchema,
  updateCampusSchema
};
