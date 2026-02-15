import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import { config } from '../../config';
import { logger } from '../services/logger.service';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.code,
      message: err.message,
    });
  }

  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
  });

  if (config.nodeEnv === 'development') {
    return res.status(500).json({
      success: false,
      error: 'INTERNAL_SERVER_ERROR',
      message: err.message,
      stack: err.stack,
    });
  }

  return res.status(500).json({
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong',
  });
}
