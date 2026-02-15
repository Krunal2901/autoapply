import { body } from 'express-validator';

export const updateProfileValidation = [
  body('name').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('phone').optional().isString().trim().isLength({ max: 20 }),
  body('linkedin').optional().isURL().withMessage('Invalid LinkedIn URL'),
];

export const updatePreferencesValidation = [
  body('locations').optional().isArray(),
  body('salaryMin').optional().isInt({ min: 0 }),
  body('salaryMax').optional().isInt({ min: 0 }),
  body('jobTypes').optional().isArray(),
  body('roles').optional().isArray(),
];

export const deleteAccountValidation = [
  body('password').notEmpty().withMessage('Password is required to delete account'),
];
