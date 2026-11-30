const express = require('express');
const rateLimit = require('express-rate-limit');
const validateId = require('../middleware/validateId');
const validateRequest = require('../middleware/validateRequest');
const { validateLessonPayload } = require('../validators/lessonValidator');
const {
  getLessons,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
} = require('../controllers/lessonController');

const router = express.Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many write requests. Please try again later.',
  },
});

router.get('/', getLessons);
router.get('/:id', validateId, getLessonById);
router.post('/', writeLimiter, validateRequest(validateLessonPayload), createLesson);
router.put('/:id', writeLimiter, validateId, validateRequest(validateLessonPayload), updateLesson);
router.delete('/:id', writeLimiter, validateId, deleteLesson);

module.exports = router;
