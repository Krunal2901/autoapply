import prisma from '../../shared/database';
import { NotFoundError, ConflictError, ForbiddenError } from '../../shared/errors';
import { ApplicationStatus } from '@prisma/client';

export interface ApplyToJobInput {
  jobId: string;
  coverLetter?: string;
  resumeId?: string;
}

async function checkApplicationLimit(userId: string): Promise<boolean> {
  const activePlan = await prisma.userPlan.findFirst({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
    },
    orderBy: { endDate: 'desc' },
  });
  
  if (!activePlan) {
    return false;
  }
  
  return activePlan.applicationsRemaining > 0;
}

async function decrementApplicationCount(userId: string): Promise<void> {
  await prisma.userPlan.updateMany({
    where: {
      userId,
      isActive: true,
      endDate: { gt: new Date() },
      applicationsRemaining: { gt: 0 },
    },
    data: {
      applicationsRemaining: { decrement: 1 },
      applicationsUsed: { increment: 1 },
    },
  });
}

export async function applyToJob(userId: string, input: ApplyToJobInput) {
  const existingApplication = await prisma.application.findUnique({
    where: {
      userId_jobId: {
        userId,
        jobId: input.jobId,
      },
    },
  });
  
  if (existingApplication) {
    throw new ConflictError('You have already applied to this job');
  }
  
  const hasLimit = await checkApplicationLimit(userId);
  if (!hasLimit) {
    throw new ForbiddenError('Application limit exceeded. Please upgrade your plan.');
  }
  
  const job = await prisma.job.findUnique({
    where: { id: input.jobId },
  });
  
  if (!job) {
    throw new NotFoundError('Job not found');
  }
  
  const application = await prisma.application.create({
    data: {
      userId,
      jobId: input.jobId,
      resumeId: input.resumeId,
      coverLetter: input.coverLetter,
      status: ApplicationStatus.APPLIED,
    },
    include: {
      job: true,
    },
  });
  
  await decrementApplicationCount(userId);
  
  return application;
}

export async function getApplications(userId: string, page = 1, limit = 20) {
  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where: { userId },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { appliedAt: 'desc' },
      include: {
        job: true,
      },
    }),
    prisma.application.count({ where: { userId } }),
  ]);
  
  return { applications, total, page, limit };
}

export async function getApplicationById(userId: string, applicationId: string) {
  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      userId,
    },
    include: {
      job: true,
    },
  });
  
  if (!application) {
    throw new NotFoundError('Application not found');
  }
  
  return application;
}

export async function updateApplicationStatus(
  userId: string,
  applicationId: string,
  status: ApplicationStatus
) {
  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      userId,
    },
  });
  
  if (!application) {
    throw new NotFoundError('Application not found');
  }
  
  const updateData: any = { status };
  
  if (status === ApplicationStatus.INTERVIEWED || 
      status === ApplicationStatus.REJECTED || 
      status === ApplicationStatus.OFFERED) {
    updateData.respondedAt = new Date();
  }
  
  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: updateData,
  });
  
  return updated;
}
