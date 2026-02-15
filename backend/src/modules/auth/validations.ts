import { body } from 'express-validator';

export const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('name').optional().isString().trim().isLength({ min: 1, max: 100 }),
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const verifyEmailValidation = [
  body('token').notEmpty().withMessage('Token is required'),
];

export const forgotPasswordValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
];

export const resetPasswordValidation = [
  body('token').notEmpty().withMessage('Token is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
];

export const verifyOTPValidation = [
  body('otp').notEmpty().withMessage('OTP is required').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('type').optional().isString().isIn(['login', 'change_password', 'change_email']),
];

export const enableOTPValidation = [
  body('secret').notEmpty().withMessage('Secret is required'),
  body('token').notEmpty().withMessage('Token is required').isLength({ min: 6, max: 6 }).withMessage('Token must be 6 digits'),
];

export const verifyOTPWithBackupCodeValidation = [
  body('code').notEmpty().withMessage('Backup code is required'),
];
