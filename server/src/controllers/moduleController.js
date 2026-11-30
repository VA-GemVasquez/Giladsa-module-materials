const { query, getClient } = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * GET /api/modules
 */
const getModules = async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT
         m.id,
         m.level_number,
         m.title,
         m.description,
         m.created_at,
         COUNT(l.id)::int AS lesson_count
       FROM modules m
       LEFT JOIN lessons l ON l.module_id = m.id
       GROUP BY m.id
       ORDER BY m.level_number ASC`
    );

    return sendSuccess(res, 200, 'Modules retrieved successfully', result.rows);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/modules
 */
const createModule = async (req, res, next) => {
  try {
    const { level_number, title, description } = req.body;

    const result = await query(
      `INSERT INTO modules (level_number, title, description)
       VALUES ($1, $2, $3)
       RETURNING id, level_number, title, description, created_at`,
      [level_number, title, description]
    );

    return sendSuccess(res, 201, 'Module created successfully', {
      ...result.rows[0],
      lesson_count: 0,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/modules/:id
 */
const updateModule = async (req, res, next) => {
  try {
    const moduleId = req.parsedId;
    const { level_number, title, description } = req.body;

    const result = await query(
      `UPDATE modules
       SET level_number = $1,
           title = $2,
           description = $3
       WHERE id = $4
       RETURNING id, level_number, title, description, created_at`,
      [level_number, title, description, moduleId]
    );

    if (result.rows.length === 0) {
      return sendError(res, 404, 'Module not found');
    }

    return sendSuccess(res, 200, 'Module updated successfully', result.rows[0]);
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/modules/:id
 * Delete a module only if it is not being used by lessons.
 */
const deleteModule = async (req, res, next) => {
  const client = await getClient();
  try {
    const moduleId = req.parsedId;
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM modules WHERE id = $1', [moduleId]);
    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'Module not found');
    }

    const usageCheck = await client.query(
      'SELECT COUNT(*)::int AS lesson_count FROM lessons WHERE module_id = $1',
      [moduleId]
    );

    if (usageCheck.rows[0].lesson_count > 0) {
      await client.query('ROLLBACK');
      return sendError(res, 409, 'Cannot delete a level that is currently used by lessons');
    }

    const deleted = await client.query(
      'DELETE FROM modules WHERE id = $1 RETURNING id, level_number, title',
      [moduleId]
    );

    await client.query('COMMIT');
    return sendSuccess(res, 200, 'Module deleted successfully', deleted.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

module.exports = {
  getModules,
  createModule,
  updateModule,
  deleteModule,
};
