/**
 * SR3: Validate and sanitize module create/update payload.
 */
const validateModulePayload = (body) => {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, message: 'Request body must be a JSON object', errors: {}, sanitized: null };
  }

  const levelNumber = Number(body.level_number);
  if (body.level_number === undefined || body.level_number === null || body.level_number === '') {
    errors.level_number = 'Level number is required';
  } else if (!Number.isInteger(levelNumber) || levelNumber < 1 || levelNumber > 6) {
    errors.level_number = 'Level number must be a whole number between 1 and 6';
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    errors.title = 'Module title is required';
  } else if (title.length > 120) {
    errors.title = 'Module title must be 120 characters or fewer';
  }

  let description = null;
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.description = 'Description must be text';
    } else {
      const trimmed = body.description.trim();
      if (trimmed.length > 1000) {
        errors.description = 'Description must be 1000 characters or fewer';
      } else {
        description = trimmed || null;
      }
    }
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    message: valid ? null : 'Please fix the highlighted validation errors',
    errors,
    sanitized: valid
      ? {
          level_number: levelNumber,
          title,
          description,
        }
      : null,
  };
};

module.exports = {
  validateModulePayload,
};
