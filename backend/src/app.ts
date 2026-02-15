import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';

import { config } from './config';
import { errorHandler } from './shared/middleware/errorHandler';
import { requestLogger } from './shared/middleware/requestLogger';
import { generalLimiter, aiLimiter, authLimiter } from './shared/middleware/rateLimiter';

import { authRoutes } from './modules/auth';
import { profileRoutes } from './modules/profile';
import { resumeRoutes } from './modules/resume';
import { jobsRoutes } from './modules/jobs';
import { applicationsRoutes } from './modules/applications';
import { plansRoutes } from './modules/plans';
import { aiRoutes } from './modules/ai';

const app: Application = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: config.frontend.url,
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(requestLogger);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/profile', generalLimiter, profileRoutes);
app.use('/api/resume', generalLimiter, resumeRoutes);
app.use('/api/jobs', generalLimiter, jobsRoutes);
app.use('/api/applications', generalLimiter, applicationsRoutes);
app.use('/api/plans', generalLimiter, plansRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'NOT_FOUND', message: 'Route not found' });
});

app.use(errorHandler);

export default app;
