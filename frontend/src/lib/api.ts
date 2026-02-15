import axios from 'axios';
import type { AuthResponse, ApiResponse, Profile, Resume, Job, Application, Plan, UserPlan } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });
          localStorage.setItem('accessToken', data.data.accessToken);
          localStorage.setItem('refreshToken', data.data.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (email: string, password: string, name?: string) => {
    const { data } = await api.post<AuthResponse>('/auth/register', { email, password, name });
    return data;
  },
  login: async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    return data;
  },
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  verifyEmail: async (token: string) => {
    const { data } = await api.post('/auth/verify-email', { token });
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  resetPassword: async (token: string, password: string) => {
    const { data } = await api.post('/auth/reset-password', { token, password });
    return data;
  },
};

export const profileApi = {
  get: async () => {
    const { data } = await api.get<ApiResponse<Profile>>('/profile');
    return data;
  },
  update: async (updates: Partial<Profile>) => {
    const { data } = await api.put<ApiResponse<Profile>>('/profile', updates);
    return data;
  },
  getPreferences: async () => {
    const { data } = await api.get<ApiResponse<Profile['preferences']>>('/profile/preferences');
    return data;
  },
  updatePreferences: async (preferences: Profile['preferences']) => {
    const { data } = await api.put<ApiResponse<Profile['preferences']>>('/profile/preferences', preferences);
    return data;
  },
};

export const resumeApi = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    const { data } = await api.post<ApiResponse<Resume>>('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  get: async () => {
    const { data } = await api.get<ApiResponse<Resume>>('/resume');
    return data;
  },
  update: async (parsedData: Resume['parsedData']) => {
    const { data } = await api.put<ApiResponse<Resume>>('/resume', { parsedData });
    return data;
  },
  delete: async () => {
    const { data } = await api.delete('/resume');
    return data;
  },
};

export const jobsApi = {
  list: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    location?: string;
    salaryMin?: number;
    salaryMax?: number;
    jobType?: string;
  }) => {
    const { data } = await api.get<ApiResponse<{ jobs: Job[]; total: number; page: number }>>('/jobs', { params });
    return data;
  },
  get: async (id: string) => {
    const { data } = await api.get<ApiResponse<Job>>(`/jobs/${id}`);
    return data;
  },
  getMatching: async (params?: {
    page?: number;
    limit?: number;
    location?: string;
    salaryMin?: number;
    salaryMax?: number;
    jobType?: string;
    minMatchScore?: number;
  }) => {
    const { data } = await api.get<ApiResponse<{ jobs: Job[]; total: number; page: number }>>('/jobs/match', { params });
    return data;
  },
};

export const applicationsApi = {
  apply: async (jobId: string, resumeId?: string, message?: string) => {
    const { data } = await api.post<ApiResponse<Application>>('/applications', { jobId, resumeId, message });
    return data;
  },
  list: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const response = await api.get<{ success: boolean; data: Application[]; pagination?: { total: number; page: number } }>('/applications', { params });
    return {
      success: response.data.success,
      data: {
        applications: response.data.data || [],
        total: response.data.pagination?.total || 0,
        page: response.data.pagination?.page || 1,
      },
    };
  },
  get: async (id: string) => {
    const { data } = await api.get<ApiResponse<Application>>(`/applications/${id}`);
    return data;
  },
  updateStatus: async (id: string, status: string, notes?: string) => {
    const { data } = await api.put<ApiResponse<Application>>(`/applications/${id}/status`, { status, notes });
    return data;
  },
};

export const plansApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<Plan[]>>('/plans/plans');
    return data;
  },
  getCurrent: async () => {
    const { data } = await api.get<ApiResponse<UserPlan>>('/plans/current');
    return data;
  },
  getRemaining: async () => {
    const { data } = await api.get<ApiResponse<{ remaining: number }>>('/plans/remaining');
    return data;
  },
  createPaymentIntent: async (planId: string) => {
    const { data } = await api.post<ApiResponse<{ clientSecret: string }>>('/plans/create-intent', { planId });
    return data;
  },
  createUpiPayment: async (planId: string) => {
    const { data } = await api.post<ApiResponse<{ upiId: string; qrCode: string }>>('/plans/create-upi', { planId });
    return data;
  },
  upgrade: async (planId: string) => {
    const { data } = await api.post<ApiResponse<UserPlan>>('/plans/upgrade', { planId });
    return data;
  },
};

export const aiApi = {
  generateMessage: async (jobId: string) => {
    const { data } = await api.post<ApiResponse<{ message: string }>>('/ai/generate-message', { jobId });
    return data;
  },
};

export default api;
