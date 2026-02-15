import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as aiService from './aiService';
import { successResponse } from '../../shared/response';

export async function generateMessage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { jobId, hrName } = req.body;
    const result = await aiService.generateMessage(req.user!.userId, { jobId, hrName });
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}
