import { config } from '../../config';
import prisma from '../../shared/database';
import { createLogger } from '../services/logger.service';

const logger = createLogger('GoogleOAuthService');

export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface GoogleTokens {
  access_token: string;
  refresh_token: string;
  id_token: string;
  expires_in: number;
  token_type: string;
}

export class GoogleOAuthService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor() {
    this.clientId = config.google.clientId;
    this.clientSecret = config.google.clientSecret;
    this.redirectUri = config.google.callbackUrl;
  }

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
      state,
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async getTokens(code: string): Promise<GoogleTokens> {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: this.redirectUri,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Failed to get Google tokens', { error });
      throw new Error('Failed to get Google tokens');
    }

    return response.json() as Promise<GoogleTokens>;
  }

  async getUserInfo(accessToken: string): Promise<GoogleUserInfo> {
    const response = await fetch(
      `https://www.googleapis.com/oauth2/v2/userinfo?alt=json`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      logger.error('Failed to get Google user info', { error });
      throw new Error('Failed to get Google user info');
    }

    return response.json() as Promise<GoogleUserInfo>;
  }

  async handleCallback(code: string): Promise<{
    user: any;
    accessToken: string;
    refreshToken: string;
    isNewUser: boolean;
  }> {
    const tokens = await this.getTokens(code);
    const googleUser = await this.getUserInfo(tokens.access_token);

    let user = await prisma.user.findUnique({
      where: { googleId: googleUser.id },
    });

    let isNewUser = false;

    if (!user) {
      user = await prisma.user.findUnique({
        where: { email: googleUser.email },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId: googleUser.id,
            googleAccessToken: tokens.access_token,
            googleRefreshToken: tokens.refresh_token,
            emailVerified: true,
          },
        });
      } else {
        isNewUser = true;
        user = await prisma.user.create({
          data: {
            email: googleUser.email,
            name: googleUser.name,
            googleId: googleUser.id,
            googleAccessToken: tokens.access_token,
            googleRefreshToken: tokens.refresh_token,
            emailVerified: true,
          },
        });

        await prisma.profile.create({
          data: { userId: user.id },
        });

        const defaultPlan = await prisma.plan.findFirst({
          where: { name: 'Free', isActive: true },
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
      }
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          googleAccessToken: tokens.access_token,
          googleRefreshToken: tokens.refresh_token,
        },
      });
    }

    const { generateAccessToken, generateRefreshToken } = await import('../auth');
    
    const payload = { userId: user.id, email: user.email };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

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
      isNewUser,
    };
  }
}

export const googleOAuthService = new GoogleOAuthService();
