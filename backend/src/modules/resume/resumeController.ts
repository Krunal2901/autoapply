import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as resumeService from './resumeService';
import { successResponse } from '../../shared/response';

export async function uploadResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ success: false, error: 'No file uploaded' });
      return;
    }
    
    const result = await resumeService.uploadResume(req.user!.userId, file);
    successResponse(res, result, 'Resume uploaded successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await resumeService.getResume(req.user!.userId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function updateResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { resumeId, ...parsedData } = req.body;
    const result = await resumeService.updateResume(req.user!.userId, resumeId, parsedData);
    successResponse(res, result, 'Resume updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function deleteResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { resumeId } = req.body;
    const result = await resumeService.deleteResume(req.user!.userId, resumeId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function setPrimaryResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { resumeId } = req.body;
    const result = await resumeService.setPrimaryResume(req.user!.userId, resumeId);
    successResponse(res, result, 'Primary resume updated');
  } catch (error) {
    next(error);
  }
}
