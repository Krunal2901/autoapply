import { Router } from 'express';
import * as aiController from './aiController';
import { validate } from '../../shared/middleware/validate';
import { optionalAuthMiddleware } from '../../shared/middleware/auth';
import { generateMessageValidation } from './validations';

const router = Router();

router.post(
  '/generate-message',
  optionalAuthMiddleware,
  validate(generateMessageValidation),
  aiController.generateMessage
);

export default router;
