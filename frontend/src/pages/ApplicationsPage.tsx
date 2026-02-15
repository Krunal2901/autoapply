import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  MoreVertical,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  ChevronDown,
  Building2,
  Calendar,
  ExternalLink,
  X
} from 'lucide-react';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, Button, Badge, Input } from '../components';
import { applicationsApi } from '../lib/api';
import { formatDate, formatRelativeTime, getStatusColor, cn } from '../lib/utils';
import type { Application, ApplicationStatus } from '../types';

const statuses: { value: ApplicationStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPLIED', label: 'Applied' },
  { value: 'VIEWED', label: 'Viewed' },
  { value: 'INTERVIEWED', label: 'Interviewed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'OFFERED', label: 'Offered' },
];

const mockApplications: Application[] = [
  {
    id: '1',
    userId: '1',
    jobId: '1',
    status: 'INTERVIEWED',
    messageSent: true,
    messageContent: 'Dear Hiring Manager,\n\nI am excited to apply for the Senior Frontend Engineer position...',
    appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    job: {
      id: '1',
      title: 'Senior Frontend Engineer',
      company: 'Stripe',
      location: 'San Francisco, CA',
      jobType: 'Full-time',
      description: 'We are looking for a Senior Frontend Engineer...',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: '2',
    userId: '1',
    jobId: '2',
    status: 'APPLIED',
    messageSent: true,
    appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    job: {
      id: '2',
      title: 'Full Stack Developer',
      company: 'Airbnb',
      location: 'Remote',
      jobType: 'Full-time',
      description: 'Join our engineering team...',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: '3',
    userId: '1',
    jobId: '3',
    status: 'REJECTED',
    messageSent: true,
    appliedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    job: {
      id: '3',
      title: 'React Native Developer',
      company: 'Shopify',
      location: 'Ottawa, Canada',
      jobType: 'Full-time',
      description: 'Build the future of commerce...',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: '4',
    userId: '1',
    jobId: '4',
    status: 'OFFERED',
    messageSent: true,
    appliedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    job: {
      id: '4',
      title: 'Backend Engineer - Python',
      company: 'Netflix',
      location: 'Los Angeles, CA',
      jobType: 'Full-time',
      description: 'Help us build entertainment...',
      createdAt: new Date().toISOString(),
    },
  },
  {
    id: '5',
    userId: '1',
    jobId: '5',
    status: 'VIEWED',
    messageSent: true,
    appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    job: {
      id: '5',
      title: 'DevOps Engineer',
      company: 'Spotify',
      location: 'Remote',
      jobType: 'Full-time',
      description: 'Join our infrastructure...',
      createdAt: new Date().toISOString(),
    },
  },
];

export function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | 'ALL'>('ALL');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      setIsLoading(true);
      try {
        const params: Record<string, string | number | undefined> = {
          page: 1,
          limit: 50,
        };
        if (selectedStatus !== 'ALL') params.status = selectedStatus;

        const response = await applicationsApi.list(params);
        if (response.success && response.data?.applications) {
          setApplications(response.data.applications);
        } else {
          setApplications(mockApplications);
        }
      } catch {
        setApplications(mockApplications);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [selectedStatus]);

  const filteredApps = applications.filter(app => {
    if (selectedStatus !== 'ALL' && app.status !== selectedStatus) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        app.job?.title?.toLowerCase().includes(query) ||
        app.job?.company?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const statusCounts: Record<string, number> = {
    ALL: applications.length,
    PENDING: applications.filter(a => a.status === 'PENDING').length,
    APPLIED: applications.filter(a => a.status === 'APPLIED').length,
    VIEWED: applications.filter(a => a.status === 'VIEWED').length,
    INTERVIEWED: applications.filter(a => a.status === 'INTERVIEWED').length,
    REJECTED: applications.filter(a => a.status === 'REJECTED').length,
    OFFERED: applications.filter(a => a.status === 'OFFERED').length,
  };

  const getStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case 'OFFERED':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'INTERVIEWED':
        return <MessageSquare className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-text-primary mb-1">
              Applications
            </h1>
            <p className="text-text-secondary">
              Track and manage all your job applications
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {statuses.map((status) => (
            <button
              key={status.value}
              onClick={() => setSelectedStatus(status.value)}
              className={cn(
                'p-3 rounded-lg text-center transition-all',
                selectedStatus === status.value
                  ? 'bg-amber-500/20 border border-amber-500/30'
                  : 'bg-bg-card border border-border hover:border-amber-500/20'
              )}
            >
              <div className={cn(
                'text-2xl font-bold mb-1',
                selectedStatus === status.value ? 'text-amber-400' : 'text-text-primary'
              )}>
                {statusCounts[status.value]}
              </div>
              <div className="text-xs text-text-secondary">{status.label}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="text"
                placeholder="Search by company or position..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all"
              />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-5 w-1/2 bg-zinc-800 rounded" />
                        <div className="h-4 w-1/3 bg-zinc-800 rounded" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredApps.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-zinc-600" />
                  </div>
                  <h3 className="text-text-primary font-medium mb-2">No applications found</h3>
                  <p className="text-text-secondary text-sm">
                    {searchQuery || selectedStatus !== 'ALL'
                      ? 'Try adjusting your filters'
                      : 'Start applying to jobs to track your progress'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredApps.map((app, i) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.03 }}
                  >
                    <Card 
                      hover 
                      className={cn(
                        'cursor-pointer transition-all',
                        selectedApp?.id === app.id ? 'ring-2 ring-amber-500' : ''
                      )}
                      onClick={() => setSelectedApp(app)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-6 h-6 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-text-primary truncate">
                                {app.job?.title || 'Position'}
                              </span>
                              {getStatusIcon(app.status)}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-text-secondary">
                              <span>{app.job?.company || 'Company'}</span>
                              <span>·</span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatRelativeTime(app.appliedAt)}
                              </span>
                            </div>
                          </div>
                          <Badge className={getStatusColor(app.status)}>
                            {app.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence>
            {selectedApp && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="hidden xl:block w-[400px] shrink-0"
              >
                <Card className="sticky top-24">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={() => setSelectedApp(null)}
                        className="text-text-muted hover:text-text-primary"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center mb-4">
                      <Building2 className="w-7 h-7 text-amber-400" />
                    </div>

                    <h2 className="text-xl font-semibold text-text-primary mb-1">
                      {selectedApp.job?.title}
                    </h2>
                    <p className="text-text-secondary mb-4">{selectedApp.job?.company}</p>

                    <div className="mb-6">
                      <Badge className={cn(getStatusColor(selectedApp.status), 'mb-4')}>
                        {selectedApp.status}
                      </Badge>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm">
                        <Calendar className="w-4 h-4 text-text-muted" />
                        <span className="text-text-secondary">
                          Applied {formatDate(selectedApp.appliedAt)}
                        </span>
                      </div>
                      {selectedApp.respondedAt && (
                        <div className="flex items-center gap-3 text-sm">
                          <Clock className="w-4 h-4 text-text-muted" />
                          <span className="text-text-secondary">
                            Last update {formatRelativeTime(selectedApp.respondedAt)}
                          </span>
                        </div>
                      )}
                    </div>

                    {selectedApp.messageContent && (
                      <div className="mb-6">
                        <h3 className="font-medium text-text-primary mb-2">Message Sent</h3>
                        <div className="p-4 rounded-lg bg-bg-secondary text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                          {selectedApp.messageContent}
                        </div>
                      </div>
                    )}

                    {selectedApp.atsUrl && (
                      <div className="mb-6">
                        <a
                          href={selectedApp.atsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View in ATS
                        </a>
                      </div>
                    )}

                    <div className="space-y-3">
                      <select
                        className="w-full px-4 py-2.5 rounded-lg bg-bg-card border border-border text-text-primary focus:outline-none focus:border-amber-500/50"
                        value={selectedApp.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value as ApplicationStatus;
                          try {
                            await applicationsApi.updateStatus(selectedApp.id, newStatus);
                            setApplications(apps => 
                              apps.map(a => 
                                a.id === selectedApp.id ? { ...a, status: newStatus } : a
                              )
                            );
                          } catch (error) {
                            console.error('Failed to update status:', error);
                          }
                        }}
                      >
                        {statuses.filter(s => s.value !== 'ALL').map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
}
