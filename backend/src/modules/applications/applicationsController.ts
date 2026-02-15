import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as applicationsService from './applicationsService';
import { successResponse, paginatedResponse } from '../../shared/response';

export async function applyToJob(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { jobId, coverLetter } = req.body;
    const application = await applicationsService.applyToJob(req.user!.userId, {
      jobId,
      coverLetter,
    });
    
    successResponse(res, application, 'Application submitted successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getApplications(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page = '1', limit = '20' } = req.query;
    
    const result = await applicationsService.getApplications(
      req.user!.userId,
      parseInt(page as string, 10),
      parseInt(limit as string, 10)
    );
    
    paginatedResponse(
      res,
      result.applications,
      result.page,
      result.limit,
      result.total
    );
  } catch (error) {
    next(error);
  }
}

export async function getApplication(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const application = await applicationsService.getApplicationById(req.user!.userId, id);
    
    successResponse(res, application);
  } catch (error) {
    next(error);
  }
}

export async function updateApplicationStatus(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const application = await applicationsService.updateApplicationStatus(
      req.user!.userId,
      id,
      status
    );
    
    successResponse(res, application, 'Application status updated');
  } catch (error) {
    next(error);
  }
}
