import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return formatDate(date);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-zinc-500/20 text-zinc-400',
    APPLIED: 'bg-blue-500/20 text-blue-400',
    VIEWED: 'bg-yellow-500/20 text-yellow-400',
    INTERVIEWED: 'bg-purple-500/20 text-purple-400',
    REJECTED: 'bg-red-500/20 text-red-400',
    OFFERED: 'bg-green-500/20 text-green-400',
    WITHDRAWN: 'bg-zinc-500/20 text-zinc-400',
  };
  return colors[status] || 'bg-zinc-500/20 text-zinc-400';
}

export function getMatchScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('accessToken');
}

export function getStoredUser(): { name?: string; email: string } | null {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function storeAuth(user: { name?: string; email: string }, accessToken: string, refreshToken: string) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  localStorage.setItem('user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}
