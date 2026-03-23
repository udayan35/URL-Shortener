const { body, param, query, validationResult } = require('express-validator');

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Auth Validators ──────────────────────────────────────────────────────────
const validateRegister = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase and a number'),
  handleValidationErrors,
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors,
];

// ─── URL Validators ───────────────────────────────────────────────────────────
const validateCreateUrl = [
  body('originalUrl')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Valid URL with http/https required')
    .isLength({ max: 2048 }).withMessage('URL too long'),
  body('customAlias')
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 }).withMessage('Alias must be 3-20 characters')
    .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Alias can only contain letters, numbers, hyphens, underscores'),
  body('title').optional().trim().isLength({ max: 100 }).withMessage('Title max 100 characters'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Max 10 tags'),
  body('tags.*').optional().trim().isLength({ max: 30 }).withMessage('Each tag max 30 characters'),
  body('expiresAt').optional().isISO8601().withMessage('Invalid date format'),
  body('maxClicks').optional().isInt({ min: 1 }).withMessage('Max clicks must be positive integer'),
  handleValidationErrors,
];

const validateUpdateUrl = [
  param('id').isMongoId().withMessage('Invalid URL ID'),
  body('title').optional().trim().isLength({ max: 100 }),
  body('tags').optional().isArray({ max: 10 }),
  body('isActive').optional().isBoolean(),
  body('expiresAt').optional().isISO8601(),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateCreateUrl,
  validateUpdateUrl,
};
