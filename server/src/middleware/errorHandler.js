const { sendError } = require('../utils/response');

/**
 * SR5: Global error handler.
 * Logs full details on the server, returns short generic messages to clients.
 */
const errorHandler = (err, req, res, _next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Invalid JSON payload');
  }

  // Payload too large
  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'Request payload is too large');
  }

  // PostgreSQL specific error codes
  if (err.code === '23505') {
    const detail = err.constraint || '';
    if (detail.includes('slug')) {
      return sendError(res, 409, 'A lesson with this slug already exists');
    }
    if (detail.includes('level_number')) {
      return sendError(res, 409, 'A module with this level number already exists');
    }
    return sendError(res, 409, 'Resource already exists');
  }

  if (err.code === '23503') {
    return sendError(res, 409, 'Cannot complete operation because referenced record is in use or missing');
  }

  if (err.code === '23514') {
    return sendError(res, 400, 'Input violates data constraints');
  }

  if (err.statusCode && err.statusCode < 500) {
    return sendError(res, err.statusCode, err.message || 'Unable to process your request');
  }

  return sendError(res, 500, 'Unable to process your request');
};

module.exports = errorHandler;
