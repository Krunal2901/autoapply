import prisma from '../../shared/database';
import { NotFoundError, ValidationError } from '../../shared/errors';
import { Prisma } from '@prisma/client';

export interface CreateJobInput {
  title: string;
  company: string;
  description: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType?: string;
  source?: string;
  applyUrl?: string;
  rawData?: Record<string, unknown>;
}

export interface JobFilters {
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  jobType?: string;
}

export async function createJob(input: CreateJobInput) {
  const job = await prisma.job.create({
    data: {
      title: input.title,
      company: input.company,
      description: input.description,
      location: input.location,
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
      jobType: input.jobType,
      source: input.source,
      applyUrl: input.applyUrl,
      rawData: input.rawData as Prisma.InputJsonValue,
    },
  });
  
  return job;
}

export async function getJobById(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
  });
  
  if (!job) {
    throw new NotFoundError('Job not found');
  }
  
  return job;
}

export async function listJobs(
  filters: JobFilters,
  page = 1,
  limit = 20
) {
  const where: Record<string, unknown> = { isActive: true };
  
  if (filters.location) {
    where.location = { contains: filters.location, mode: 'insensitive' };
  }
  
  if (filters.salaryMin) {
    where.salaryMax = { gte: filters.salaryMin };
  }
  
  if (filters.salaryMax) {
    where.salaryMin = { lte: filters.salaryMax };
  }
  
  if (filters.jobType) {
    where.jobType = filters.jobType;
  }
  
  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.job.count({ where }),
  ]);
  
  return { jobs, total, page, limit };
}

export async function getMatchingJobs(
  userId: string,
  filters: {
    locations?: string;
    salaryMin?: number;
    salaryMax?: number;
    jobTypes?: string;
    minMatchScore?: number;
  },
  page = 1,
  limit = 20
) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      profileSkills: {
        include: { skill: true },
      },
    },
  });
  
  if (!profile || !profile.rawParsedData) {
    throw new ValidationError('Profile or resume data not found');
  }
  
  const parsedData = profile.rawParsedData as { skills?: string[] };
  const userSkills = parsedData.skills || profile.profileSkills.map(ps => ps.skill.name);
  
  const preferences = (profile.preferences as {
    locations?: string[];
    salaryMin?: number;
    salaryMax?: number;
    jobTypes?: string[];
  }) || {};
  
  const where: Record<string, unknown> = { isActive: true };
  
  if (filters.locations || preferences.locations?.length) {
    const locations = filters.locations?.split(',') || preferences.locations;
    where.location = {
      in: locations,
      mode: 'insensitive',
    };
  }
  
  if (filters.salaryMin || preferences.salaryMin) {
    const minSalary = filters.salaryMin || preferences.salaryMin;
    where.salaryMax = { gte: minSalary };
  }
  
  if (filters.salaryMax || preferences.salaryMax) {
    const maxSalary = filters.salaryMax || preferences.salaryMax;
    where.salaryMin = { lte: maxSalary };
  }
  
  if (filters.jobTypes || preferences.jobTypes?.length) {
    const jobTypes = filters.jobTypes?.split(',') || preferences.jobTypes;
    where.jobType = { in: jobTypes };
  }
  
  const jobs = await prisma.job.findMany({
    where,
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
  
  const minMatchScore = filters.minMatchScore || 30;
  
  const jobsWithScore = jobs.map((job) => {
    const jobSkills: string[] = [];
    const score = calculateMatchScore(userSkills, jobSkills, job.title);
    
    return { ...job, matchScore: score };
  });
  
  const matchingJobs = jobsWithScore.filter((job) => job.matchScore >= minMatchScore);
  const total = matchingJobs.length;
  
  return { jobs: matchingJobs, total, page, limit };
}

function calculateMatchScore(
  userSkills: string[],
  jobSkills: string[],
  jobTitle: string
): number {
  if (userSkills.length === 0) return 0;
  
  const userSkillsLower = userSkills.map((s) => s.toLowerCase());
  const jobSkillsLower = jobSkills.map((s) => s.toLowerCase());
  
  const matchedSkills = userSkillsLower.filter((skill) =>
    jobSkillsLower.some((js) => js.includes(skill) || skill.includes(js))
  );
  
  const skillScore = (matchedSkills.length / Math.max(userSkills.length, 1)) * 70;
  
  const titleKeywords = ['engineer', 'developer', 'manager', 'analyst', 'designer'];
  const titleLower = jobTitle.toLowerCase();
  const titleBonus = titleKeywords.some((kw) => titleLower.includes(kw)) ? 30 : 0;
  
  return Math.min(Math.round(skillScore + titleBonus), 100);
}
