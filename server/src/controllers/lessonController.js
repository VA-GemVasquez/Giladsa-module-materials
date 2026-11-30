const { query, getClient } = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response');

// SR1: Strict server-side allowlist for sorting
const SORT_ALLOWLIST = {
  newest: 'l.created_at DESC, l.id DESC',
  oldest: 'l.created_at ASC, l.id ASC',
  title: 'LOWER(l.title) ASC, l.id ASC',
  level: 'm.level_number ASC, l.order_index ASC, l.id ASC',
};

/**
 * Helper to fetch a single lesson with its module info, objectives, and sections.
 */
const fetchFullLesson = async (dbClient, lessonId) => {
  const lessonResult = await dbClient.query(
    `SELECT
       l.id,
       l.module_id,
       l.title,
       l.slug,
       l.summary,
       l.difficulty,
       l.estimated_minutes,
       l.xp_reward,
       l.order_index,
       l.is_published,
       l.created_at,
       l.updated_at,
       m.level_number,
       m.title AS module_title
     FROM lessons l
     INNER JOIN modules m ON m.id = l.module_id
     WHERE l.id = $1`,
    [lessonId]
  );

  if (lessonResult.rows.length === 0) {
    return null;
  }

  const [objectivesResult, sectionsResult] = await Promise.all([
    dbClient.query(
      `SELECT id, lesson_id, order_index, objective_text, created_at
       FROM learning_objectives
       WHERE lesson_id = $1
       ORDER BY order_index ASC, id ASC`,
      [lessonId]
    ),
    dbClient.query(
      `SELECT id, lesson_id, step_number, heading, body, code_example, created_at
       FROM lesson_sections
       WHERE lesson_id = $1
       ORDER BY step_number ASC, id ASC`,
      [lessonId]
    ),
  ]);

  return {
    ...lessonResult.rows[0],
    learning_objectives: objectivesResult.rows,
    lesson_sections: sectionsResult.rows,
  };
};

/**
 * GET /api/lessons
 * Supports ?search=, ?module=, ?sort=, ?page=, ?limit=
 */
const getLessons = async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawModule = req.query.module;
    const rawSort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`l.title ILIKE $${params.length}`);
    }

    if (rawModule !== undefined && rawModule !== '') {
      if (!/^[1-9]\d*$/.test(String(rawModule))) {
        return sendError(res, 400, 'Invalid module filter');
      }
      params.push(Number(rawModule));
      conditions.push(`l.module_id = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderByClause = SORT_ALLOWLIST[rawSort] || SORT_ALLOWLIST.newest;

    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM lessons l
      INNER JOIN modules m ON m.id = l.module_id
      ${whereClause}
    `;
    const countResult = await query(countSql, params);
    const total = countResult.rows[0].total;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const dataParams = [...params, limit, offset];
    const dataSql = `
      SELECT
        l.id,
        l.module_id,
        l.title,
        l.slug,
        l.summary,
        l.difficulty,
        l.estimated_minutes,
        l.xp_reward,
        l.order_index,
        l.is_published,
        l.created_at,
        l.updated_at,
        m.level_number,
        m.title AS module_title
      FROM lessons l
      INNER JOIN modules m ON m.id = l.module_id
      ${whereClause}
      ORDER BY ${orderByClause}
      LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
    `;

    const lessonsResult = await query(dataSql, dataParams);

    return sendSuccess(res, 200, 'Lessons retrieved successfully', {
      items: lessonsResult.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/lessons/:id
 */
const getLessonById = async (req, res, next) => {
  try {
    const lesson = await fetchFullLesson({ query }, req.parsedId);

    if (!lesson) {
      return sendError(res, 404, 'Lesson not found');
    }

    return sendSuccess(res, 200, 'Lesson retrieved successfully', lesson);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/lessons
 */
const createLesson = async (req, res, next) => {
  const client = await getClient();
  try {
    const {
      module_id,
      title,
      slug,
      summary,
      difficulty,
      estimated_minutes,
      xp_reward,
      order_index,
      is_published,
      learning_objectives,
      lesson_sections,
    } = req.body;

    await client.query('BEGIN');

    // Verify module exists
    const moduleCheck = await client.query('SELECT id FROM modules WHERE id = $1', [module_id]);
    if (moduleCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 400, 'Selected level/module does not exist', {
        module_id: 'Selected level/module does not exist',
      });
    }

    const insertLessonResult = await client.query(
      `INSERT INTO lessons (
         module_id, title, slug, summary, difficulty,
         estimated_minutes, xp_reward, order_index, is_published
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        module_id,
        title,
        slug,
        summary,
        difficulty,
        estimated_minutes,
        xp_reward,
        order_index,
        is_published,
      ]
    );

    const newLessonId = insertLessonResult.rows[0].id;

    for (const obj of learning_objectives) {
      await client.query(
        `INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
         VALUES ($1, $2, $3)`,
        [newLessonId, obj.order_index, obj.objective_text]
      );
    }

    for (const sec of lesson_sections) {
      await client.query(
        `INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
         VALUES ($1, $2, $3, $4, $5)`,
        [newLessonId, sec.step_number, sec.heading, sec.body, sec.code_example]
      );
    }

    const fullLesson = await fetchFullLesson(client, newLessonId);
    await client.query('COMMIT');

    return sendSuccess(res, 201, 'Lesson created successfully', fullLesson);
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

/**
 * PUT /api/lessons/:id
 */
const updateLesson = async (req, res, next) => {
  const client = await getClient();
  try {
    const lessonId = req.parsedId;
    const {
      module_id,
      title,
      slug,
      summary,
      difficulty,
      estimated_minutes,
      xp_reward,
      order_index,
      is_published,
      learning_objectives,
      lesson_sections,
    } = req.body;

    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM lessons WHERE id = $1', [lessonId]);
    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'Lesson not found');
    }

    const moduleCheck = await client.query('SELECT id FROM modules WHERE id = $1', [module_id]);
    if (moduleCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 400, 'Selected level/module does not exist', {
        module_id: 'Selected level/module does not exist',
      });
    }

    await client.query(
      `UPDATE lessons
       SET module_id = $1,
           title = $2,
           slug = $3,
           summary = $4,
           difficulty = $5,
           estimated_minutes = $6,
           xp_reward = $7,
           order_index = $8,
           is_published = $9,
           updated_at = now()
       WHERE id = $10`,
      [
        module_id,
        title,
        slug,
        summary,
        difficulty,
        estimated_minutes,
        xp_reward,
        order_index,
        is_published,
        lessonId,
      ]
    );

    // Replace learning objectives cleanly inside transaction
    await client.query('DELETE FROM learning_objectives WHERE lesson_id = $1', [lessonId]);
    for (const obj of learning_objectives) {
      await client.query(
        `INSERT INTO learning_objectives (lesson_id, order_index, objective_text)
         VALUES ($1, $2, $3)`,
        [lessonId, obj.order_index, obj.objective_text]
      );
    }

    // Replace lesson sections cleanly inside transaction
    await client.query('DELETE FROM lesson_sections WHERE lesson_id = $1', [lessonId]);
    for (const sec of lesson_sections) {
      await client.query(
        `INSERT INTO lesson_sections (lesson_id, step_number, heading, body, code_example)
         VALUES ($1, $2, $3, $4, $5)`,
        [lessonId, sec.step_number, sec.heading, sec.body, sec.code_example]
      );
    }

    const updatedLesson = await fetchFullLesson(client, lessonId);
    await client.query('COMMIT');

    return sendSuccess(res, 200, 'Lesson updated successfully', updatedLesson);
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

/**
 * DELETE /api/lessons/:id
 */
const deleteLesson = async (req, res, next) => {
  const client = await getClient();
  try {
    const lessonId = req.parsedId;
    await client.query('BEGIN');

    const result = await client.query(
      'DELETE FROM lessons WHERE id = $1 RETURNING id, title',
      [lessonId]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'Lesson not found');
    }

    await client.query('COMMIT');
    return sendSuccess(res, 200, 'Lesson deleted successfully', result.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
};

module.exports = {
  getLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
};
