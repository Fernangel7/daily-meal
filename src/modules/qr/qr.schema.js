const inspectQrSchema = {
  body: {
    type: 'object',
    required: ['qr_token'],
    properties: {
      qr_token: { type: 'string', minLength: 5 }
    }
  }
};

const redeemQrSchema = {
  body: {
    type: 'object',
    required: ['qr_token'],
    properties: {
      qr_token: { type: 'string', minLength: 5 },
      store_id: { type: 'integer' }
    }
  }
};

module.exports = {
  inspectQrSchema,
  redeemQrSchema
};
