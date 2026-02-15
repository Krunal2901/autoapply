import { Router } from 'express';
import * as applicationsController from './applicationsController';
import { validate } from '../../shared/middleware/validate';
import { authMiddleware } from '../../shared/middleware/auth';
import { createApplicationValidation, updateApplicationStatusValidation } from './validations';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(createApplicationValidation), applicationsController.applyToJob);
router.get('/', applicationsController.getApplications);
router.get('/:id', applicationsController.getApplication);
router.put('/:id/status', validate(updateApplicationStatusValidation), applicationsController.updateApplicationStatus);

export default router;
