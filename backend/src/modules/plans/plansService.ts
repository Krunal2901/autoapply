import Stripe from 'stripe';
import prisma from '../../shared/database';
import { config } from '../../config';
import { NotFoundError, ValidationError, ConflictError } from '../../shared/errors';
import { PaymentStatus, PaymentMethod } from '@prisma/client';

const stripe = config.stripe.secretKey ? new Stripe(config.stripe.secretKey, { apiVersion: '2023-10-16' }) : null;

export async function getAllPlans() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });
  
  return plans;
}

export async function getCurrentPlan(userId: string) {
  const activePlan = await prisma.userPlan.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
    },
    include: {
      plan: true,
    },
    orderBy: { endDate: 'desc' },
  });
  
  if (!activePlan) {
    const freePlan = await prisma.plan.findFirst({
      where: { isDefault: true, isActive: true },
    });
    
    return {
      plan: freePlan,
      applicationsRemaining: 0,
      startDate: null,
      endDate: null,
    };
  }
  
  return {
    plan: activePlan.plan,
    applicationsRemaining: activePlan.applicationsRemaining,
    applicationsUsed: activePlan.applicationsUsed,
    startDate: activePlan.startDate,
    endDate: activePlan.endDate,
  };
}

export async function getRemainingApplications(userId: string) {
  const activePlan = await prisma.userPlan.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
    },
  });
  
  return activePlan?.applicationsRemaining || 0;
}

export async function createPaymentIntent(userId: string, planId: string) {
  const plan = await prisma.plan.findUnique({
    where: { id: planId },
  });
  
  if (!plan) {
    throw new NotFoundError('Plan not found');
  }
  
  if (!stripe) {
    throw new ValidationError('Stripe is not configured');
  }
  
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(Number(plan.price) * 100),
    currency: plan.currency || 'usd',
    metadata: {
      userId,
      planId,
    },
  });
  
  await prisma.payment.create({
    data: {
      userId,
      amount: plan.price,
      currency: plan.currency || 'usd',
      method: PaymentMethod.STRIPE,
      stripePaymentId: paymentIntent.id,
      planId: plan.id,
      status: PaymentStatus.PENDING,
    },
  });
  
  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
  };
}

export async function createUpiPayment(userId: string, planId: string, _upiId: string) {
  const plan = await prisma.plan.findUnique({
    where: { id: planId },
  });
  
  if (!plan) {
    throw new NotFoundError('Plan not found');
  }
  
  const upiTransactionId = `UPI${Date.now()}${Math.random().toString(36).substring(7).toUpperCase()}`;
  
  const payment = await prisma.payment.create({
    data: {
      userId,
      amount: plan.price,
      currency: plan.currency || 'usd',
      method: PaymentMethod.UPI,
      upiTransactionId,
      planId: plan.id,
      status: PaymentStatus.PENDING,
    },
  });
  
  return {
    upiId: 'autoapply@upi',
    upiTransactionId,
    amount: plan.price,
    currency: plan.currency || 'usd',
    paymentId: payment.id,
  };
}

export async function handlePaymentWebhook(event: Stripe.Event) {
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object as Stripe.PaymentIntent;
    const { userId, planId } = paymentIntent.metadata;
    
    await prisma.payment.updateMany({
      where: {
        stripePaymentId: paymentIntent.id,
      },
      data: {
        status: PaymentStatus.COMPLETED,
        completedAt: new Date(),
      },
    });
    
    if (userId && planId) {
      await activatePlan(userId, planId);
    }
  }
}

async function activatePlan(userId: string, planId: string) {
  const plan = await prisma.plan.findUnique({
    where: { id: planId },
  });
  
  if (!plan) return;
  
  await prisma.userPlan.updateMany({
    where: {
      userId,
      isActive: true,
    },
    data: {
      isActive: false,
    },
  });
  
  const now = new Date();
  const endDate = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  
  await prisma.userPlan.create({
    data: {
      userId,
      planId,
      applicationsRemaining: plan.applicationsAllowed,
      aiMessagesRemaining: (plan.features as { aiMessages?: number })?.aiMessages || 50,
      startDate: now,
      endDate,
      isActive: true,
    },
  });
}

export async function upgradePlan(userId: string, planId: string) {
  const existingActivePlan = await prisma.userPlan.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
    },
  });
  
  if (existingActivePlan && existingActivePlan.planId === planId) {
    throw new ConflictError('You are already on this plan');
  }
  
  await activatePlan(userId, planId);
  
  return { message: 'Plan upgraded successfully' };
}

export async function purchasePayPerUse(userId: string, credits: number) {
  const creditPrice = 0.5;
  const totalAmount = credits * creditPrice;
  
  const activePlan = await prisma.userPlan.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
    },
  });
  
  if (activePlan) {
    await prisma.userPlan.update({
      where: { id: activePlan.id },
      data: {
        applicationsRemaining: {
          increment: credits,
        },
      },
    });
  } else {
    const freePlan = await prisma.plan.findFirst({
      where: { isDefault: true, isActive: true },
    });
    
    if (!freePlan) {
      throw new NotFoundError('Free plan not found');
    }
    
    const now = new Date();
    await prisma.userPlan.create({
      data: {
        userId,
        planId: freePlan.id,
        applicationsRemaining: credits,
        startDate: now,
        endDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
        isActive: true,
      },
    });
  }
  
  await prisma.payment.create({
    data: {
      userId,
      amount: totalAmount,
      currency: 'usd',
      method: PaymentMethod.STRIPE,
      status: PaymentStatus.COMPLETED,
      completedAt: new Date(),
    },
  });
  
  return {
    creditsPurchased: credits,
    amount: totalAmount,
    message: 'Credits purchased successfully',
  };
}
