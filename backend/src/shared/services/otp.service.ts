import { authenticator } from 'otplib';
import { config } from '../../config';
import prisma from '../../shared/database';
import { emailService } from '../services/email.service';
import { createLogger } from '../services/logger.service';
import crypto from 'crypto';

const logger = createLogger('OTPService');

export interface GenerateOTPResult {
  otp: string;
  expiresAt: Date;
}

export class OTPService {
  constructor() {
    authenticator.options = {
      digits: config.otp.digits,
      step: config.otp.period,
      window: config.otp.window,
    };
  }

  async generateOTP(userId: string, type: string = 'login'): Promise<string> {
    const otp = authenticator.generate(this.getSecret(userId));
    const expiresAt = new Date(Date.now() + config.otp.period * 1000);

    await prisma.oTPVerification.create({
      data: {
        userId,
        otp,
        type,
        expiresAt,
      },
    });

    return otp;
  }

  async generateAndSendOTP(email: string, name: string, userId: string, type: string = 'login'): Promise<boolean> {
    const otp = await this.generateOTP(userId, type);
    return emailService.sendOTPCode(email, name, otp, type);
  }

  async verifyOTP(userId: string, otp: string, type: string = 'login'): Promise<boolean> {
    const verification = await prisma.oTPVerification.findFirst({
      where: {
        userId,
        type,
        used: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!verification) {
      logger.warn('No valid OTP found', { userId, type });
      return false;
    }

    const secret = this.getSecret(userId);
    const isValid = authenticator.verify({ token: otp, secret });

    if (!isValid) {
      await prisma.oTPVerification.update({
        where: { id: verification.id },
        data: { attempts: { increment: 1 } },
      });
      logger.warn('Invalid OTP attempt', { userId, attempts: verification.attempts + 1 });
      return false;
    }

    await prisma.oTPVerification.update({
      where: { id: verification.id },
      data: { used: true },
    });

    return true;
  }

  async generateTOTPSecret(userId: string): Promise<string> {
    const secret = authenticator.generateSecret();
    return secret;
  }

  async enableTOTP(userId: string, secret: string, token: string): Promise<boolean> {
    const isValid = authenticator.verify({ token, secret });
    
    if (!isValid) {
      return false;
    }

    const backupCodes = this.generateBackupCodes();

    await prisma.user.update({
      where: { id: userId },
      data: {
        otpEnabled: true,
        otpSecret: secret,
        otpBackupCodes: JSON.stringify(backupCodes),
      },
    });

    return true;
  }

  async disableTOTP(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        otpEnabled: false,
        otpSecret: null,
        otpBackupCodes: null,
      },
    });
  }

  async verifyTOTP(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.otpEnabled || !user.otpSecret) {
      return false;
    }

    return authenticator.verify({ token, secret: user.otpSecret });
  }

  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.otpBackupCodes) {
      return false;
    }

    const backupCodes = JSON.parse(user.otpBackupCodes) as string[];
    const codeIndex = backupCodes.findIndex(c => c === code);

    if (codeIndex === -1) {
      return false;
    }

    backupCodes.splice(codeIndex, 1);

    await prisma.user.update({
      where: { id: userId },
      data: { otpBackupCodes: JSON.stringify(backupCodes) },
    });

    return true;
  }

  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const newBackupCodes = this.generateBackupCodes();

    await prisma.user.update({
      where: { id: userId },
      data: { otpBackupCodes: JSON.stringify(newBackupCodes) },
    });

    return newBackupCodes;
  }

  private getSecret(userId: string): string {
    return `${config.otp.issuer}:${userId}`;
  }

  private generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < config.otp.backupCodes; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }
}

export const otpService = new OTPService();
