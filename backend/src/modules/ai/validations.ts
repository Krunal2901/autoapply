import { body } from 'express-validator';

export const generateMessageValidation = [
  body('jobId').isUUID().withMessage('Valid job ID is required'),
  body('hrName').optional().isString().trim(),
];
