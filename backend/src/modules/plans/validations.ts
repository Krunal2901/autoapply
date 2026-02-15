import { body } from 'express-validator';

export const createPaymentIntentValidation = [
  body('planId').isUUID().withMessage('Valid plan ID is required'),
];

export const createUpiPaymentValidation = [
  body('planId').isUUID().withMessage('Valid plan ID is required'),
  body('upiId').notEmpty().withMessage('UPI ID is required'),
];

export const upgradePlanValidation = [
  body('planId').isUUID().withMessage('Valid plan ID is required'),
];

export const payPerUseValidation = [
  body('credits').isInt({ min: 1, max: 100 }).withMessage('Credits must be between 1 and 100'),
];
