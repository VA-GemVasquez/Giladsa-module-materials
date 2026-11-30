const { sendError } = require('../utils/response');

/**
 * Middleware factory that validates and sanitizes req.body using a validator function.
 */
const validateRequest = (validatorFn) => (req, res, next) => {
  const { valid, errors, sanitized, message } = validatorFn(req.body);

  if (!valid) {
    return sendError(res, 400, message || 'Invalid input data', errors);
  }

  req.body = sanitized;
  return next();
};

module.exports = validateRequest;
