const listStoresSchema = {
  querystring: {
    type: 'object',
    properties: {
      campus_id: { type: 'integer' },
      is_open: { type: 'integer' },
      search: { type: 'string' }
    }
  }
};

const getStoreSchema = {
  params: {
    type: 'object',
    required: ['identifier'],
    properties: {
      identifier: { type: 'string' }
    }
  }
};

const createStoreSchema = {
  body: {
    type: 'object',
    required: ['campus_id', 'owner_id', 'name', 'slug', 'location_details', 'opening_time', 'closing_time'],
    properties: {
      campus_id: { type: 'integer' },
      owner_id: { type: 'integer' },
      name: { type: 'string', minLength: 2 },
      slug: { type: 'string', minLength: 2 },
      description: { type: 'string' },
      location_details: { type: 'string' },
      banner_image_url: { type: 'string' },
      logo_image_url: { type: 'string' },
      opening_time: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },
      closing_time: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },
      is_open: { type: 'integer', enum: [0, 1] },
      prep_time_avg_minutes: { type: 'integer', minimum: 1 }
    }
  }
};

const updateStoreSchema = {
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
      description: { type: 'string' },
      location_details: { type: 'string' },
      banner_image_url: { type: 'string' },
      logo_image_url: { type: 'string' },
      opening_time: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },
      closing_time: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' },
      is_open: { type: 'integer', enum: [0, 1] },
      prep_time_avg_minutes: { type: 'integer', minimum: 1 }
    }
  }
};

const toggleStoreStatusSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    required: ['is_open'],
    properties: {
      is_open: { type: 'integer', enum: [0, 1] }
    }
  }
};

const addStaffSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' }
    }
  },
  body: {
    type: 'object',
    required: ['user_id'],
    properties: {
      user_id: { type: 'integer' }
    }
  }
};

module.exports = {
  listStoresSchema,
  getStoreSchema,
  createStoreSchema,
  updateStoreSchema,
  toggleStoreStatusSchema,
  addStaffSchema
};
