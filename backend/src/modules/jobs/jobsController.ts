import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as jobsService from './jobsService';
import { successResponse, paginatedResponse } from '../../shared/response';

export async function createJob(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const job = await jobsService.createJob(req.body);
    successResponse(res, job, 'Job created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getJob(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const job = await jobsService.getJobById(id);
    successResponse(res, job);
  } catch (error) {
    next(error);
  }
}

export async function listJobs(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page = '1', limit = '20', location, salaryMin, salaryMax, jobType } = req.query;
    
    const result = await jobsService.listJobs(
      {
        location: location as string,
        salaryMin: salaryMin ? parseInt(salaryMin as string, 10) : undefined,
        salaryMax: salaryMax ? parseInt(salaryMax as string, 10) : undefined,
        jobType: jobType as string,
      },
      parseInt(page as string, 10),
      parseInt(limit as string, 10)
    );
    
    paginatedResponse(
      res,
      result.jobs,
      result.page,
      result.limit,
      result.total
    );
  } catch (error) {
    next(error);
  }
}

export async function getMatchingJobs(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { page = '1', limit = '20', locations, salaryMin, salaryMax, jobTypes, minMatchScore } = req.query;
    
    const result = await jobsService.getMatchingJobs(
      req.user!.userId,
      {
        locations: locations as string,
        salaryMin: salaryMin ? parseInt(salaryMin as string, 10) : undefined,
        salaryMax: salaryMax ? parseInt(salaryMax as string, 10) : undefined,
        jobTypes: jobTypes as string,
        minMatchScore: minMatchScore ? parseInt(minMatchScore as string, 10) : undefined,
      },
      parseInt(page as string, 10),
      parseInt(limit as string, 10)
    );
    
    paginatedResponse(
      res,
      result.jobs,
      result.page,
      result.limit,
      result.total
    );
  } catch (error) {
    next(error);
  }
}
