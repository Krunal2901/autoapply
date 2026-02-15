import { Router } from 'express';
import * as jobsController from './jobsController';
import { validate } from '../../shared/middleware/validate';
import { authMiddleware, optionalAuthMiddleware } from '../../shared/middleware/auth';
import { createJobValidation, listJobsValidation, getJobsValidation } from './validations';

const router = Router();

router.post('/', authMiddleware, validate(createJobValidation), jobsController.createJob);
router.get('/', optionalAuthMiddleware, validate(listJobsValidation), jobsController.listJobs);
router.get('/match', authMiddleware, validate(getJobsValidation), jobsController.getMatchingJobs);
router.get('/:id', optionalAuthMiddleware, jobsController.getJob);

export default router;
