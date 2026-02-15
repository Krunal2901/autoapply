import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import * as plansService from './plansService';
import { successResponse } from '../../shared/response';

export async function getPlans(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const plans = await plansService.getAllPlans();
    successResponse(res, plans);
  } catch (error) {
    next(error);
  }
}

export async function getCurrentPlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const plan = await plansService.getCurrentPlan(req.user!.userId);
    successResponse(res, plan);
  } catch (error) {
    next(error);
  }
}

export async function getRemaining(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const remaining = await plansService.getRemainingApplications(req.user!.userId);
    successResponse(res, { remaining });
  } catch (error) {
    next(error);
  }
}

export async function createPaymentIntent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId } = req.body;
    const result = await plansService.createPaymentIntent(req.user!.userId, planId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function createUpiPayment(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId, upiId } = req.body;
    const result = await plansService.createUpiPayment(req.user!.userId, planId, upiId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function upgradePlan(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { planId } = req.body;
    const result = await plansService.upgradePlan(req.user!.userId, planId);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function purchasePayPerUse(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { credits } = req.body;
    const result = await plansService.purchasePayPerUse(req.user!.userId, credits);
    successResponse(res, result);
  } catch (error) {
    next(error);
  }
}

export async function handleWebhook(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const event = req.body;
    await plansService.handlePaymentWebhook(event);
    successResponse(res, { received: true });
  } catch (error) {
    next(error);
  }
}
