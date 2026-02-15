import { Router } from 'express';
import * as resumeController from './resumeController';
import { authMiddleware } from '../../shared/middleware/auth';
import { upload } from './upload';

const router = Router();

router.use(authMiddleware);

router.post('/upload', upload.single('resume'), resumeController.uploadResume);
router.get('/', resumeController.getResume);
router.put('/', resumeController.updateResume);
router.delete('/', resumeController.deleteResume);
router.put('/primary', resumeController.setPrimaryResume);

export default router;
