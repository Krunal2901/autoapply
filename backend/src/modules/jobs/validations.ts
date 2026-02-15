import { body, query } from 'express-validator';

export const createJobValidation = [
  body('title').notEmpty().trim().isLength({ max: 200 }),
  body('company').notEmpty().trim().isLength({ max: 200 }),
  body('description').notEmpty().isLength({ max: 10000 }),
  body('location').optional().trim().isLength({ max: 100 }),
  body('salaryMin').optional().isInt({ min: 0 }),
  body('salaryMax').optional().isInt({ min: 0 }),
  body('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']),
  body('source').optional().trim().isLength({ max: 100 }),
  body('applyUrl').optional().isURL(),
];

export const listJobsValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('location').optional().trim(),
  query('salaryMin').optional().isInt({ min: 0 }),
  query('salaryMax').optional().isInt({ min: 0 }),
  query('jobType').optional().isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']),
  query('minMatchScore').optional().isInt({ min: 0, max: 100 }),
];

export const getJobsValidation = [
  query('locations').optional().isString(),
  query('salaryMin').optional().isInt({ min: 0 }),
  query('salaryMax').optional().isInt({ min: 0 }),
  query('jobTypes').optional().isString(),
  query('minMatchScore').optional().isInt({ min: 0, max: 100 }),
];
