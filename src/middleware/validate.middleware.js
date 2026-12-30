import { body, validationResult } from 'express-validator';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

export const validateProject = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('technologies').isArray().withMessage('Technologies must be an array'),
  body('features').optional().isArray().withMessage('Features must be an array'),
  validateRequest
];

export const validateSkill = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('category').isIn(['frontend', 'backend', 'AI', 'business', 'tools']).withMessage('Invalid category'),
  body('level').optional({ checkFalsy: true }).isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  validateRequest
];

export const validateMessage = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 120 }).withMessage('Name must be 120 characters or fewer'),
  body('email').trim().isEmail().withMessage('Valid email is required').isLength({ max: 254 }).withMessage('Email must be 254 characters or fewer'),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 5000 }).withMessage('Message must be 5000 characters or fewer'),
  validateRequest
];
