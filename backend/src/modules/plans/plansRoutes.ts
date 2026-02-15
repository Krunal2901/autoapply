import { Router } from 'express';
import * as plansController from './plansController';
import { validate } from '../../shared/middleware/validate';
import { authMiddleware } from '../../shared/middleware/auth';
import {
  createPaymentIntentValidation,
  createUpiPaymentValidation,
  upgradePlanValidation,
  payPerUseValidation,
} from './validations';

const router = Router();

router.get('/plans', plansController.getPlans);
router.get('/current', authMiddleware, plansController.getCurrentPlan);
router.get('/remaining', authMiddleware, plansController.getRemaining);

router.post('/create-intent', authMiddleware, validate(createPaymentIntentValidation), plansController.createPaymentIntent);
router.post('/create-upi', authMiddleware, validate(createUpiPaymentValidation), plansController.createUpiPayment);
router.post('/upgrade', authMiddleware, validate(upgradePlanValidation), plansController.upgradePlan);
router.post('/pay-per-use', authMiddleware, validate(payPerUseValidation), plansController.purchasePayPerUse);

router.post('/webhook', plansController.handleWebhook);

export default router;
