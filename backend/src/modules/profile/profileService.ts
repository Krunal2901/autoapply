import prisma from '../../shared/database';
import { NotFoundError, UnauthorizedError } from '../../shared/errors';
import { comparePassword } from '../../shared/auth';
import { Prisma } from '@prisma/client';

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  linkedin?: string;
}

export interface UpdatePreferencesInput {
  locations?: string[];
  salaryMin?: number;
  salaryMax?: number;
  jobTypes?: string[];
  roles?: string[];
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      linkedinUrl: true,
      emailVerified: true,
      createdAt: true,
    },
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  return { user, profile };
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  const [updatedUser] = await Promise.all([
    prisma.user.update({
      where: { id: userId },
      data: {
        name: input.name,
        phone: input.phone,
        linkedinUrl: input.linkedin,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        linkedinUrl: true,
        emailVerified: true,
      },
    }),
    input.linkedin ? prisma.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
    }) : Promise.resolve(null),
  ]);
  
  return updatedUser;
}

export async function getPreferences(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  return profile.preferences || {};
}

export async function updatePreferences(userId: string, input: UpdatePreferencesInput) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  const currentPreferences = (profile.preferences as Record<string, unknown>) || {};
  
  const updatedPreferences = {
    ...currentPreferences,
    locations: input.locations ?? currentPreferences.locations,
    salaryMin: input.salaryMin ?? currentPreferences.salaryMin,
    salaryMax: input.salaryMax ?? currentPreferences.salaryMax,
    jobTypes: input.jobTypes ?? currentPreferences.jobTypes,
    roles: input.roles ?? currentPreferences.roles,
  };
  
  await prisma.profile.update({
    where: { userId },
    data: { preferences: updatedPreferences as Prisma.InputJsonValue },
  });
  
  return updatedPreferences;
}

export async function deleteAccount(userId: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  if (!user || !user.passwordHash) {
    throw new NotFoundError('User not found');
  }
  
  const isValidPassword = await comparePassword(password, user.passwordHash);
  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid password');
  }
  
  await prisma.user.delete({
    where: { id: userId },
  });
  
  return { message: 'Account deleted successfully' };
}
