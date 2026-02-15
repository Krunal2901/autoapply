export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  linkedinUrl?: string;
  emailVerified: boolean;
  role: 'USER' | 'ADMIN';
}

export interface Profile {
  id: string;
  userId: string;
  parsedName?: string;
  parsedEmail?: string;
  parsedPhone?: string;
  parsedLinkedin?: string;
  rawParsedData?: Record<string, unknown>;
  preferences?: {
    locations: string[];
    salaryMin: number;
    salaryMax: number;
    jobTypes: string[];
  };
}

export interface Resume {
  id: string;
  profileId: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  parsedData?: {
    name?: string;
    email?: string;
    phone?: string;
    linkedin?: string;
    skills?: string[];
    experience?: string[];
    education?: string[];
  };
  isPrimary: boolean;
  version: number;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  description: string;
  location?: string;
  locationType?: 'remote' | 'onsite' | 'hybrid';
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  jobType?: string;
  source?: string;
  sourceUrl?: string;
  applyUrl?: string;
  atsSource?: string;
  isFeatured?: boolean;
  matchScore?: number;
  createdAt: string;
}

export type ApplicationStatus = 
  | 'PENDING'
  | 'APPLIED'
  | 'VIEWED'
  | 'INTERVIEWED'
  | 'REJECTED'
  | 'OFFERED'
  | 'WITHDRAWN';

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  job?: Job;
  resumeId?: string;
  status: ApplicationStatus;
  messageSent: boolean;
  messageContent?: string;
  atsId?: string;
  atsUrl?: string;
  coverLetter?: string;
  notes?: string;
  appliedAt: string;
  respondedAt?: string;
  updatedAt: string;
}

export interface Plan {
  id: string;
  name: string;
  stripePriceId?: string;
  applicationsAllowed: number;
  price: number;
  currency: string;
  durationDays: number;
  description?: string;
  features?: Record<string, boolean>;
  isActive: boolean;
  isDefault: boolean;
}

export interface UserPlan {
  id: string;
  userId: string;
  planId: string;
  plan?: Plan;
  applicationsRemaining: number;
  applicationsUsed: number;
  aiMessagesRemaining?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Payment {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  method: 'STRIPE' | 'UPI';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'CANCELLED';
  stripePaymentId?: string;
  upiTransactionId?: string;
  planId?: string;
  description?: string;
  createdAt: string;
  completedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  error?: string;
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
