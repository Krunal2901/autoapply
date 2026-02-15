import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as authService from './authService';
import { successResponse } from '../../shared/response';
import { googleOAuthService } from '../../shared/services/google-oauth.service';
import { otpService } from '../../shared/services/otp.service';

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password, name } = req.body;
    const result = await authService.register({ email, password, name });
    
    successResponse(
      res,
      {
        user: result.user,
        message: 'Registration successful. Please verify your email.',
      },
      undefined,
      201
    );
  } catch (error) {
    next(error);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    
    if ('requiresOTP' in result) {
      return successResponse(res, {
        requiresOTP: true,
        message: 'Please verify your identity with OTP',
      });
    }
    
    successResponse(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { token } = req.body;
    const result = await authService.verifyEmail(token);
    
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { token, password } = req.body;
    const result = await authService.resetPassword(token, password);
    
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.body.refreshToken || req.headers['x-refresh-token'] as string;
    const result = await authService.logout(req.user!.userId, refreshToken);
    
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.body.refreshToken || req.headers['x-refresh-token'] as string;
    const result = await authService.refreshAccessToken(refreshToken);
    
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function googleAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const state = Math.random().toString(36).substring(7);
    const authUrl = googleOAuthService.getAuthUrl(state);
    res.json({ url: authUrl });
  } catch (error) {
    next(error);
  }
}

export async function googleCallback(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { code } = req.query;
    if (!code || typeof code !== 'string') {
      return res.redirect(`${process.env.FRONTEND_URL}/login?error=missing_code`);
    }
    
    const result = await googleOAuthService.handleCallback(code);
    const redirectUrl = new URL(`${process.env.FRONTEND_URL}/auth/callback`);
    redirectUrl.searchParams.set('accessToken', result.accessToken);
    redirectUrl.searchParams.set('refreshToken', result.refreshToken);
    redirectUrl.searchParams.set('isNewUser', result.isNewUser.toString());
    
    res.redirect(redirectUrl.toString());
  } catch (error) {
    next(error);
  }
}

export async function sendOTP(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { type } = req.body;
    const userId = req.user!.userId;
    
    const user = await authService.getUserById(userId);
    
    await otpService.generateAndSendOTP(
      user.email,
      user.name || '',
      userId,
      type || 'login'
    );
    
    successResponse(res, { message: 'OTP sent successfully' });
  } catch (error) {
    next(error);
  }
}

export async function verifyOTP(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { otp, type } = req.body;
    const userId = req.user!.userId;
    
    const isValid = await otpService.verifyOTP(userId, otp, type || 'login');
    
    if (!isValid) {
      return successResponse(res, { 
        valid: false, 
        message: 'Invalid or expired OTP' 
      });
    }
    
    successResponse(res, { valid: true, message: 'OTP verified successfully' });
  } catch (error) {
    next(error);
  }
}

export async function enableOTP(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { secret, token } = req.body;
    const userId = req.user!.userId;
    
    const success = await otpService.enableTOTP(userId, secret, token);
    
    if (!success) {
      return successResponse(res, { 
        success: false, 
        message: 'Invalid token. Please verify your authenticator app.' 
      }, undefined, 400);
    }
    
    const backupCodes = await otpService.regenerateBackupCodes(userId);
    
    successResponse(res, { 
      success: true, 
      message: '2FA enabled successfully',
      backupCodes 
    });
  } catch (error) {
    next(error);
  }
}

export async function disableOTP(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    
    await otpService.disableTOTP(userId);
    
    successResponse(res, { message: '2FA disabled successfully' });
  } catch (error) {
    next(error);
  }
}

export async function regenerateBackupCodes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    
    const backupCodes = await otpService.regenerateBackupCodes(userId);
    
    successResponse(res, { backupCodes });
  } catch (error) {
    next(error);
  }
}
