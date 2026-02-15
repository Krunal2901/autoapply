import fs from 'fs';
import path from 'path';
import prisma from '../../shared/database';
import { NotFoundError, ValidationError } from '../../shared/errors';
import { Prisma } from '@prisma/client';

export interface ParsedResumeData {
  name?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  skills?: string[];
  experience?: Array<{
    title?: string;
    company?: string;
    duration?: string;
    description?: string;
  }>;
  education?: Array<{
    degree?: string;
    institution?: string;
    year?: string;
  }>;
}

async function extractTextFromFile(filePath: string, mimeType: string): Promise<string> {
  if (mimeType === 'text/plain' || mimeType === 'text/rtf') {
    return fs.readFileSync(filePath, 'utf-8');
  }
  
  if (mimeType === 'application/pdf') {
    return `[PDF parsing would require pdf-parse library - ${path.basename(filePath)}]`;
  }
  
  if (
    mimeType === 'application/msword' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return `[DOCX parsing would require mammoth library - ${path.basename(filePath)}]`;
  }
  
  throw new ValidationError('Unsupported file format');
}

function parseResumeText(text: string): ParsedResumeData {
  const data: ParsedResumeData = {
    skills: [],
    experience: [],
    education: [],
  };
  
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) {
    data.email = emailMatch[0];
  }
  
  const phoneMatch = text.match(/(\+?1?[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  if (phoneMatch) {
    data.phone = phoneMatch[0];
  }
  
  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w-]+/i);
  if (linkedinMatch) {
    data.linkedin = `https://${linkedinMatch[0]}`;
  }
  
  const nameMatch = text.match(/^([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/m);
  if (nameMatch) {
    data.name = nameMatch[1];
  }
  
  const skillKeywords = [
    'javascript', 'typescript', 'python', 'java', 'react', 'angular', 'vue',
    'node', 'express', 'graphql', 'sql', 'postgresql', 'mongodb', 'aws',
    'docker', 'kubernetes', 'git', 'rest', 'api', 'frontend', 'backend',
    'fullstack', 'devops', 'machine learning', 'data science',
  ];
  
  const lowerText = text.toLowerCase();
  data.skills = skillKeywords.filter(skill => lowerText.includes(skill));
  
  return data;
}

export async function uploadResume(
  userId: string,
  file: Express.Multer.File
): Promise<{ resumeId: string; parsedData: ParsedResumeData }> {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  const text = await extractTextFromFile(file.path, file.mimetype);
  const parsedData = parseResumeText(text);
  
  const fileUrl = `/uploads/resumes/${file.filename}`;
  
  const existingPrimary = await prisma.resume.findFirst({
    where: {
      profileId: profile.id,
      isPrimary: true,
    },
  });
  
  const resume = await prisma.resume.create({
    data: {
      profileId: profile.id,
      fileName: file.originalname,
      fileUrl,
      fileSize: file.size,
      mimeType: file.mimetype,
      parsedData: parsedData as unknown as Prisma.InputJsonValue,
      isPrimary: !existingPrimary,
      version: existingPrimary ? (existingPrimary.version + 1) : 1,
    },
  });
  
  if (!existingPrimary) {
    await prisma.profile.update({
      where: { userId },
      data: {
        parsedName: parsedData.name,
        parsedEmail: parsedData.email,
        parsedPhone: parsedData.phone,
        parsedLinkedin: parsedData.linkedin,
        rawParsedData: parsedData as unknown as Prisma.InputJsonValue,
      },
    });
  }
  
  return { resumeId: resume.id, parsedData };
}

export async function getResume(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      resumes: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  
  if (!profile || profile.resumes.length === 0) {
    throw new NotFoundError('Resume not found');
  }
  
  const primaryResume = profile.resumes.find(r => r.isPrimary) || profile.resumes[0];
  
  return {
    resumes: profile.resumes.map(r => ({
      id: r.id,
      fileName: r.fileName,
      fileUrl: r.fileUrl,
      isPrimary: r.isPrimary,
      version: r.version,
      createdAt: r.createdAt,
      parsedData: r.parsedData,
    })),
    primary: {
      id: primaryResume.id,
      fileName: primaryResume.fileName,
      fileUrl: primaryResume.fileUrl,
      parsedData: primaryResume.parsedData,
    },
  };
}

export async function setPrimaryResume(userId: string, resumeId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      resumes: true,
    },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  const resume = profile.resumes.find(r => r.id === resumeId);
  if (!resume) {
    throw new NotFoundError('Resume not found');
  }
  
  const parsedData = resume.parsedData as Record<string, unknown> | null;
  
  await prisma.$transaction([
    prisma.resume.updateMany({
      where: { profileId: profile.id },
      data: { isPrimary: false },
    }),
    prisma.resume.update({
      where: { id: resumeId },
      data: { isPrimary: true },
    }),
    prisma.profile.update({
      where: { userId },
      data: {
        parsedName: parsedData?.name as string | undefined,
        parsedEmail: parsedData?.email as string | undefined,
        parsedPhone: parsedData?.phone as string | undefined,
        parsedLinkedin: parsedData?.linkedin as string | undefined,
        rawParsedData: parsedData as Prisma.InputJsonValue | undefined,
      },
    }),
  ]);
  
  return { message: 'Primary resume updated' };
}

export async function updateResume(userId: string, resumeId: string, parsedData: ParsedResumeData) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, profileId: profile.id },
  });
  
  if (!resume) {
    throw new NotFoundError('Resume not found');
  }
  
  const updatedResume = await prisma.resume.update({
    where: { id: resumeId },
    data: {
      parsedData: parsedData as unknown as Prisma.InputJsonValue,
    },
  });
  
  if (resume.isPrimary) {
    await prisma.profile.update({
      where: { userId },
      data: {
        parsedName: parsedData.name,
        parsedEmail: parsedData.email,
        parsedPhone: parsedData.phone,
        parsedLinkedin: parsedData.linkedin,
        rawParsedData: parsedData as unknown as Prisma.InputJsonValue,
      },
    });
  }
  
  return updatedResume;
}

export async function deleteResume(userId: string, resumeId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  
  if (!profile) {
    throw new NotFoundError('Profile not found');
  }
  
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, profileId: profile.id },
  });
  
  if (!resume) {
    throw new NotFoundError('Resume not found');
  }
  
  const filePath = path.join('uploads', 'resumes', path.basename(resume.fileUrl));
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  
  await prisma.resume.delete({
    where: { id: resumeId },
  });
  
  if (resume.isPrimary) {
    const newPrimary = await prisma.resume.findFirst({
      where: { profileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
    
    if (newPrimary) {
      await prisma.resume.update({
        where: { id: newPrimary.id },
        data: { isPrimary: true },
      });
    }
  }
  
  return { message: 'Resume deleted successfully' };
}
