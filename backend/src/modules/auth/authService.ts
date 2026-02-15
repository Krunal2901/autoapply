import prisma from '../../shared/database';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
  generateEmailVerificationToken,
  generatePasswordResetToken,
} from '../../shared/auth';
import { NotFoundError, UnauthorizedError, ConflictError } from '../../shared/errors';
import { emailService } from '../../shared/services/email.service';
import { otpService } from '../../shared/services/otp.service';

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function register(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });
  
  if (existingUser) {
    throw new ConflictError('Email already registered');
  }
  
  const passwordHash = await hashPassword(input.password);
  
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
    },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });
  
  await prisma.profile.create({
    data: { userId: user.id },
  });
  
  const defaultPlan = await prisma.plan.findFirst({
    where: { isDefault: true, isActive: true },
  });
  
  if (defaultPlan) {
    const now = new Date();
    await prisma.userPlan.create({
      data: {
        userId: user.id,
        planId: defaultPlan.id,
        applicationsRemaining: defaultPlan.applicationsAllowed,
        startDate: now,
        endDate: new Date(now.getTime() + defaultPlan.durationDays * 24 * 60 * 60 * 1000),
      },
    });
  }
  
  const emailVerifyToken = generateEmailVerificationToken();
  const emailVerifyExpires = new Date();
  emailVerifyExpires.setHours(emailVerifyExpires.getHours() + 24);
  
  await prisma.emailVerification.create({
    data: {
      userId: user.id,
      token: emailVerifyToken,
      expiresAt: emailVerifyExpires,
    },
  });
  
  await emailService.sendVerificationEmail(user.email, user.name || '', emailVerifyToken);
  
  return { user, emailVerifyToken };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });
  
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }
  
  if (!user.passwordHash) {
    throw new UnauthorizedError('Please login with Google');
  }
  
  const isValidPassword = await comparePassword(input.password, user.passwordHash);
  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid email or password');
  }
  
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  
  const otpEnabled = await prisma.oTPVerification.findFirst({
    where: {
      userId: user.id,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  if (otpEnabled) {
    await otpService.generateAndSendOTP(user.email, user.name || '', user.id, 'login');
    
    return {
      requiresOTP: true,
      message: 'Please verify your identity with OTP',
    };
  }
  
  return generateTokens(user);
}

export async function loginWithOTP(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  return generateTokens(user);
}

async function generateTokens(user: any) {
  const payload: TokenPayload = { userId: user.id, email: user.email };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshToken,
      expiresAt,
    },
  });
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerified: user.emailVerified,
    },
    accessToken,
    refreshToken,
  };
}

export async function verifyEmail(token: string) {
  const verification = await prisma.emailVerification.findUnique({
    where: { token },
  });
  
  if (!verification || verification.expiresAt < new Date() || verification.usedAt) {
    throw new UnauthorizedError('Invalid or expired verification token');
  }
  
  await prisma.$transaction([
    prisma.emailVerification.update({
      where: { id: verification.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: verification.userId },
      data: { emailVerified: true },
    }),
  ]);
  
  return { message: 'Email verified successfully' };
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  
  if (!user) {
    return { message: 'If the email exists, a reset link has been sent' };
  }
  
  const resetToken = generatePasswordResetToken();
  const resetExpires = new Date();
  resetExpires.setHours(resetExpires.getHours() + 1);
  
  await prisma.passwordReset.create({
    data: {
      userId: user.id,
      token: resetToken,
      expiresAt: resetExpires,
    },
  });
  
  await emailService.sendPasswordResetEmail(user.email, user.name || '', resetToken);
  
  return { message: 'Password reset email sent' };
}

export async function resetPassword(token: string, newPassword: string) {
  const reset = await prisma.passwordReset.findUnique({
    where: { token },
  });
  
  if (!reset || reset.expiresAt < new Date() || reset.usedAt) {
    throw new UnauthorizedError('Invalid or expired reset token');
  }
  
  const passwordHash = await hashPassword(newPassword);
  
  await prisma.$transaction([
    prisma.passwordReset.update({
      where: { id: reset.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: reset.userId },
      data: { passwordHash },
    }),
  ]);
  
  await prisma.refreshToken.deleteMany({
    where: { userId: reset.userId },
  });
  
  return { message: 'Password reset successfully' };
}

export async function logout(userId: string, refreshToken: string) {
  await prisma.refreshToken.deleteMany({
    where: { userId, token: refreshToken },
  });
  
  return { message: 'Logged out successfully' };
}

export async function refreshAccessToken(refreshToken: string) {
  const payload = verifyRefreshToken(refreshToken);
  
  const storedToken = await prisma.refreshToken.findFirst({
    where: {
      userId: payload.userId,
      token: refreshToken,
      expiresAt: { gt: new Date() },
    },
  });
  
  if (!storedToken) {
    throw new UnauthorizedError('Invalid refresh token');
  }
  
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  const newPayload: TokenPayload = { userId: user.id, email: user.email };
  const accessToken = generateAccessToken(newPayload);
  
  return { accessToken };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      emailVerified: true,
    },
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  return user;
}
