const loginSchema = {
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string' }
    }
  }
};

const registerSchema = {
  body: {
    type: 'object',
    required: ['name', 'email', 'password', 'campus_id'],
    properties: {
      name: { type: 'string', minLength: 2 },
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 6 },
      campus_id: { type: 'integer' },
      phone: { type: 'string' },
      student_or_staff_id: { type: 'string' }
    }
  }
};

const changePasswordSchema = {
  body: {
    type: 'object',
    required: ['current_password', 'new_password'],
    properties: {
      current_password: { type: 'string' },
      new_password: { type: 'string', minLength: 6 }
    }
  }
};

module.exports = {
  loginSchema,
  registerSchema,
  changePasswordSchema
};
