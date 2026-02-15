import { body, param } from 'express-validator';

export const createApplicationValidation = [
  body('jobId').isUUID().withMessage('Valid job ID is required'),
  body('coverLetter').optional().isLength({ max: 5000 }),
];

export const updateApplicationStatusValidation = [
  param('id').isUUID().withMessage('Valid application ID is required'),
  body('status').isIn(['pending', 'applied', 'viewed', 'interview', 'rejected', 'accepted']),
];
