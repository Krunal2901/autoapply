import { Router } from 'express';
import * as profileController from './profileController';
import { validate } from '../../shared/middleware/validate';
import { authMiddleware } from '../../shared/middleware/auth';
import {
  updateProfileValidation,
  updatePreferencesValidation,
  deleteAccountValidation,
} from './validations';

const router = Router();

router.use(authMiddleware);

router.get('/', profileController.getProfile);
router.put('/', validate(updateProfileValidation), profileController.updateProfile);
router.delete('/', validate(deleteAccountValidation), profileController.deleteAccount);
router.get('/preferences', profileController.getPreferences);
router.put('/preferences', validate(updatePreferencesValidation), profileController.updatePreferences);

export default router;
