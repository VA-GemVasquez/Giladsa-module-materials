/**
 * Send a standardized success JSON response.
 */
const sendSuccess = (res, statusCode, message, data = null) => {
  const payload = {
    success: true,
    message,
  };

  if (data !== null && data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

/**
 * Send a standardized error JSON response.
 */
const sendError = (res, statusCode, message, errors = undefined) => {
  const payload = {
    success: false,
    message,
  };

  if (errors && Object.keys(errors).length > 0) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  sendSuccess,
  sendError,
};
