import prisma from '../../shared/database';
import { NotFoundError, ValidationError } from '../../shared/errors';

export interface GenerateMessageInput {
  jobId: string;
  hrName?: string;
}

function generateTemplateMessage(
  candidateName: string,
  jobTitle: string,
  company: string,
  skills: string[],
  hrName?: string
): string {
  const greeting = hrName ? `Dear ${hrName},` : 'Dear Hiring Manager,';
  const skillList = skills.slice(0, 5).join(', ');
  
  return `${greeting}

I am writing to express my strong interest in the ${jobTitle} position at ${company}. With my background in ${skillList}, I believe I would be a valuable addition to your team.

In my career, I have developed a passion for delivering high-quality solutions and continuously improving my skills. I am excited about the opportunity to contribute to ${company} and grow alongside your team.

I would welcome the opportunity to discuss how my experience aligns with your needs. Thank you for considering my application.

Best regards,
${candidateName}`;
}

export async function generateMessage(userId: string, input: GenerateMessageInput) {
  const [profile, job] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId },
      include: {
        profileSkills: {
          include: { skill: true },
        },
      },
    }),
    prisma.job.findUnique({
      where: { id: input.jobId },
    }),
  ]);
  
  if (!job) {
    throw new NotFoundError('Job not found');
  }
  
  if (!profile || !profile.rawParsedData) {
    throw new ValidationError('Profile or resume data not found. Please upload your resume first.');
  }
  
  const parsedData = profile.rawParsedData as {
    name?: string;
    skills?: string[];
  };
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  const candidateName = parsedData.name || profile.parsedName || user?.name || 'Candidate';
  const skills = parsedData.skills || profile.profileSkills.map(ps => ps.skill.name);
  
  const message = generateTemplateMessage(
    candidateName,
    job.title,
    job.company,
    skills,
    input.hrName
  );
  
  return {
    message,
    metadata: {
      jobTitle: job.title,
      company: job.company,
      skillsUsed: skills.slice(0, 5),
    },
  };
}
