const listUsersSchema = {
  querystring: {
    type: 'object',
    properties: {
      role: { type: 'string' },
      campus_id: { type: 'integer' },
      is_active: { type: 'integer' }
    }
  }
};

const getUserByIdSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  }
};

const createUserSchema = {
  body: {
    type: 'object',
    required: ['name', 'email', 'password', 'role'],
    properties: {
      name: { type: 'string', minLength: 2 },
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 6 },
      role: {
        type: 'string',
        enum: ['SUPER_ADMIN', 'CAMPUS_ADMIN', 'STORE_OWNER', 'STORE_STAFF', 'CONSUMER']
      },
      campus_id: { type: 'integer' },
      phone: { type: 'string' },
      student_or_staff_id: { type: 'string' }
    }
  }
};

const updateUserSchema = {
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
      campus_id: { type: 'integer' },
      phone: { type: 'string' },
      student_or_staff_id: { type: 'string' },
      is_active: { type: 'integer', enum: [0, 1] }
    }
  }
};

module.exports = {
  listUsersSchema,
  getUserByIdSchema,
  createUserSchema,
  updateUserSchema
};
