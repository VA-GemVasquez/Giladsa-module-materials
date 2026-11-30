const ALLOWED_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isPositiveInt = (val) => Number.isInteger(val) && val > 0;

/**
 * SR3: Validate and sanitize lesson create/update payload.
 * Strips unknown fields and returns field-level errors.
 */
const validateLessonPayload = (body) => {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, message: 'Request body must be a JSON object', errors: {}, sanitized: null };
  }

  // title
  const rawTitle = typeof body.title === 'string' ? body.title.trim() : '';
  if (!rawTitle) {
    errors.title = 'Lesson title is required';
  } else if (rawTitle.length > 120) {
    errors.title = 'Lesson title must be 120 characters or fewer';
  }

  // slug
  const rawSlug = typeof body.slug === 'string' ? body.slug.trim() : '';
  if (!rawSlug) {
    errors.slug = 'Slug is required';
  } else if (rawSlug.length > 80) {
    errors.slug = 'Slug must be 80 characters or fewer';
  } else if (!SLUG_REGEX.test(rawSlug)) {
    errors.slug = 'Slug must contain only lowercase letters, numbers, and hyphens';
  }

  // module_id
  const moduleId = Number(body.module_id);
  if (body.module_id === undefined || body.module_id === null || body.module_id === '') {
    errors.module_id = 'Level / module is required';
  } else if (!isPositiveInt(moduleId)) {
    errors.module_id = 'Module ID must be a positive whole number';
  }

  // summary (optional)
  let summary = null;
  if (body.summary !== undefined && body.summary !== null) {
    if (typeof body.summary !== 'string') {
      errors.summary = 'Summary must be text';
    } else {
      const trimmed = body.summary.trim();
      if (trimmed.length > 2000) {
        errors.summary = 'Summary must be 2000 characters or fewer';
      } else {
        summary = trimmed || null;
      }
    }
  }

  // difficulty
  const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
  if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
    errors.difficulty = 'Difficulty must be Beginner, Intermediate, or Advanced';
  }

  // estimated_minutes (optional/nullable positive integer)
  let estimatedMinutes = null;
  if (body.estimated_minutes !== undefined && body.estimated_minutes !== null && body.estimated_minutes !== '') {
    const parsedMinutes = Number(body.estimated_minutes);
    if (!isPositiveInt(parsedMinutes) || parsedMinutes > 1000) {
      errors.estimated_minutes = 'Estimated minutes must be a whole number between 1 and 1000';
    } else {
      estimatedMinutes = parsedMinutes;
    }
  }

  // xp_reward (optional/nullable integer 0..500)
  let xpReward = 0;
  if (body.xp_reward !== undefined && body.xp_reward !== null && body.xp_reward !== '') {
    const parsedXp = Number(body.xp_reward);
    if (!Number.isInteger(parsedXp) || parsedXp < 0 || parsedXp > 500) {
      errors.xp_reward = 'XP reward must be a whole number between 0 and 500';
    } else {
      xpReward = parsedXp;
    }
  }

  // order_index (required positive integer >= 1)
  let orderIndex = 1;
  if (body.order_index !== undefined && body.order_index !== null && body.order_index !== '') {
    const parsedOrder = Number(body.order_index);
    if (!isPositiveInt(parsedOrder)) {
      errors.order_index = 'Order in level must be a whole number of 1 or more';
    } else {
      orderIndex = parsedOrder;
    }
  }

  // is_published (boolean)
  let isPublished = true;
  if (body.is_published !== undefined) {
    if (typeof body.is_published !== 'boolean') {
      errors.is_published = 'Published status must be a boolean';
    } else {
      isPublished = body.is_published;
    }
  }

  // learning_objectives (array)
  const sanitizedObjectives = [];
  if (body.learning_objectives !== undefined) {
    if (!Array.isArray(body.learning_objectives)) {
      errors.learning_objectives = 'Learning objectives must be an array';
    } else {
      body.learning_objectives.forEach((obj, idx) => {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
          errors[`learning_objectives.${idx}`] = 'Each learning objective must be an object';
          return;
        }
        const text = typeof obj.objective_text === 'string' ? obj.objective_text.trim() : '';
        if (!text) {
          errors[`learning_objectives.${idx}`] = 'Objective text is required';
        } else if (text.length > 500) {
          errors[`learning_objectives.${idx}`] = 'Objective text must be 500 characters or fewer';
        } else {
          sanitizedObjectives.push({
            order_index: idx + 1,
            objective_text: text,
          });
        }
      });
    }
  }

  // lesson_sections (array)
  const sanitizedSections = [];
  if (body.lesson_sections !== undefined) {
    if (!Array.isArray(body.lesson_sections)) {
      errors.lesson_sections = 'Lesson sections must be an array';
    } else {
      body.lesson_sections.forEach((sec, idx) => {
        if (!sec || typeof sec !== 'object' || Array.isArray(sec)) {
          errors[`lesson_sections.${idx}`] = 'Each lesson section must be an object';
          return;
        }
        const heading = typeof sec.heading === 'string' ? sec.heading.trim() : '';
        const sectionBody = typeof sec.body === 'string' ? sec.body.trim() : '';
        let codeExample = null;

        if (!heading) {
          errors[`lesson_sections.${idx}.heading`] = 'Section heading is required';
        } else if (heading.length > 200) {
          errors[`lesson_sections.${idx}.heading`] = 'Section heading must be 200 characters or fewer';
        }

        if (!sectionBody) {
          errors[`lesson_sections.${idx}.body`] = 'Section body text is required';
        }

        if (sec.code_example !== undefined && sec.code_example !== null) {
          if (typeof sec.code_example !== 'string') {
            errors[`lesson_sections.${idx}.code_example`] = 'Code example must be text';
          } else {
            codeExample = sec.code_example.trim() === '' ? null : sec.code_example;
          }
        }

        if (!errors[`lesson_sections.${idx}.heading`] && !errors[`lesson_sections.${idx}.body`] && !errors[`lesson_sections.${idx}.code_example`]) {
          sanitizedSections.push({
            step_number: idx + 1,
            heading,
            body: sectionBody,
            code_example: codeExample,
          });
        }
      });
    }
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    message: valid ? null : 'Please fix the highlighted validation errors',
    errors,
    sanitized: valid
      ? {
          module_id: moduleId,
          title: rawTitle,
          slug: rawSlug,
          summary,
          difficulty,
          estimated_minutes: estimatedMinutes,
          xp_reward: xpReward,
          order_index: orderIndex,
          is_published: isPublished,
          learning_objectives: sanitizedObjectives,
          lesson_sections: sanitizedSections,
        }
      : null,
  };
};

module.exports = {
  validateLessonPayload,
  ALLOWED_DIFFICULTIES,
};
