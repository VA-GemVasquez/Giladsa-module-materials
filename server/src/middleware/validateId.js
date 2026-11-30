const { sendError } = require('../utils/response');

/**
 * SR6: Validate that :id route parameter is a positive whole number.
 */
const validateId = (req, res, next) => {
  const rawId = req.params.id;

  if (typeof rawId !== 'string' || !/^[1-9]\d*$/.test(rawId)) {
    return sendError(res, 400, 'Invalid id');
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return sendError(res, 400, 'Invalid id');
  }

  req.parsedId = parsed;
  return next();
};

module.exports = validateId;
