import { Router } from 'express';
import * as authController from './authController';
import { validate } from '../../shared/middleware/validate';
import { authMiddleware } from '../../shared/middleware/auth';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import {
  registerValidation,
  loginValidation,
  verifyEmailValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  verifyOTPValidation,
  enableOTPValidation,
} from './validations';

const router = Router();

router.post('/register', validate(registerValidation), asyncHandler(authController.register));
router.post('/login', validate(loginValidation), asyncHandler(authController.login));
router.post('/verify-email', validate(verifyEmailValidation), asyncHandler(authController.verifyEmail));
router.post('/forgot-password', validate(forgotPasswordValidation), asyncHandler(authController.forgotPassword));
router.post('/reset-password', validate(resetPasswordValidation), asyncHandler(authController.resetPassword));
router.post('/logout', authMiddleware, asyncHandler(authController.logout));
router.post('/refresh', asyncHandler(authController.refreshToken));

router.get('/google', asyncHandler(authController.googleAuth));
router.get('/google/callback', asyncHandler(authController.googleCallback));

router.post('/otp/send', authMiddleware, asyncHandler(authController.sendOTP));
router.post('/otp/verify', validate(verifyOTPValidation), asyncHandler(authController.verifyOTP));
router.post('/otp/enable', authMiddleware, validate(enableOTPValidation), asyncHandler(authController.enableOTP));
router.post('/otp/disable', authMiddleware, asyncHandler(authController.disableOTP));
router.post('/otp/backup-codes/regenerate', authMiddleware, asyncHandler(authController.regenerateBackupCodes));

export default router;
