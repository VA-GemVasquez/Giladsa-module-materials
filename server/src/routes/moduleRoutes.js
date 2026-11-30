const express = require('express');
const rateLimit = require('express-rate-limit');
const validateId = require('../middleware/validateId');
const validateRequest = require('../middleware/validateRequest');
const { validateModulePayload } = require('../validators/moduleValidator');
const {
  getModules,
  createModule,
  updateModule,
  deleteModule,
} = require('../controllers/moduleController');

const router = express.Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many write requests. Please try again later.',
  },
});

router.get('/', getModules);
router.post('/', writeLimiter, validateRequest(validateModulePayload), createModule);
router.put('/:id', writeLimiter, validateId, validateRequest(validateModulePayload), updateModule);
router.delete('/:id', writeLimiter, validateId, deleteModule);

module.exports = router;
