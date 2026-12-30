import express from 'express';
import { body } from 'express-validator';
import { chatWithAssistant } from '../controllers/assistant.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';

const router = express.Router();

router.post('/chat', [
  body('messages')
    .isArray({ min: 1, max: 12 })
    .withMessage('Send between 1 and 12 chat messages.'),
  body('messages.*.role')
    .isIn(['user', 'assistant'])
    .withMessage('Chat message roles must be user or assistant.'),
  body('messages.*.content')
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 2000 })
    .withMessage('Each chat message must contain 1 to 2000 characters.'),
  body('messages')
    .custom((messages) => Array.isArray(messages) && messages.at(-1)?.role === 'user')
    .withMessage('The latest chat message must be from the visitor.'),
  validateRequest
], chatWithAssistant);

export default router;
