function sendSuccess(reply, statusCode, message, data = null, meta = null) {
  const payload = {
    success: true,
    message,
    data
  };

  if (meta !== null) {
    payload.meta = meta;
  }

  return reply.code(statusCode).send(payload);
}

function sendError(reply, statusCode, message, errors = null) {
  const payload = {
    success: false,
    message
  };

  if (errors !== null) {
    payload.errors = errors;
  }

  return reply.code(statusCode).send(payload);
}

module.exports = {
  sendSuccess,
  sendError
};
