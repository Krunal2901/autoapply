import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as profileService from './profileService';
import { successResponse } from '../../shared/response';

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await profileService.getProfile(req.user!.userId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { name, phone, linkedin } = req.body;
    await profileService.updateProfile(req.user!.userId, { name, phone, linkedin });
    successResponse(res, { message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
}

export async function getPreferences(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await profileService.getPreferences(req.user!.userId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { locations, salaryMin, salaryMax, jobTypes, roles } = req.body;
    const result = await profileService.updatePreferences(req.user!.userId, {
      locations,
      salaryMin,
      salaryMax,
      jobTypes,
      roles,
    });
    successResponse(res, result, 'Preferences updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteAccount(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { password } = req.body;
    await profileService.deleteAccount(req.user!.userId, password);
    successResponse(res, { message: 'Account deleted successfully' }, undefined, 200);
  } catch (error) {
    next(error);
  }
}
