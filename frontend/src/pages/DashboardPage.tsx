import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  FileText, 
  TrendingUp, 
  Clock, 
  Users, 
  CheckCircle2,
  ArrowRight,
  Zap,
  AlertCircle
} from 'lucide-react';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, Button, Badge } from '../components';
import { useAuth } from '../context/AuthContext';
import { applicationsApi, plansApi } from '../lib/api';
import { formatRelativeTime, getStatusColor } from '../lib/utils';
import type { Application, UserPlan } from '../types';

const stats = [
  { label: 'Total Applied', value: '47', icon: Briefcase, color: 'from-blue-500 to-blue-600' },
  { label: 'Interviewed', value: '8', icon: Users, color: 'from-purple-500 to-purple-600' },
  { label: 'Offers', value: '2', icon: CheckCircle2, color: 'from-green-500 to-green-600' },
  { label: 'In Progress', value: '12', icon: Clock, color: 'from-amber-500 to-amber-600' },
];

export function DashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [userPlan, setUserPlan] = useState<UserPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, planRes] = await Promise.all([
          applicationsApi.list({ limit: 5, sortBy: 'appliedAt', sortOrder: 'desc' }),
          plansApi.getCurrent(),
        ]);
        
        if (appsRes.success && appsRes.data) {
          setApplications(appsRes.data.applications);
        }
        if (planRes.success && planRes.data) {
          setUserPlan(planRes.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const totalApplied = applications.length;
  const interviewed = applications.filter(a => a.status === 'INTERVIEWED').length;
  const offered = applications.filter(a => a.status === 'OFFERED').length;
  const pending = applications.filter(a => ['PENDING', 'APPLIED', 'VIEWED'].includes(a.status)).length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-text-primary mb-1">
              Welcome back, {user?.name || 'there'}!
            </h1>
            <p className="text-text-secondary">
              Here's what's happening with your job search
            </p>
          </div>
          <Link to="/jobs">
            <Button>
              <Briefcase className="w-4 h-4" />
              Find Jobs
            </Button>
          </Link>
        </div>

        {userPlan && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-amber-500/20">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                      <Zap className="w-7 h-7 text-black" />
                    </div>
                    <div>
                      <div className="text-amber-400 font-medium mb-1">
                        {userPlan.plan?.name || 'Pro Plan'}
                      </div>
                      <div className="text-text-secondary text-sm">
                        {userPlan.applicationsRemaining} applications remaining
                      </div>
                    </div>
                  </div>
                  {userPlan.applicationsRemaining < 10 && (
                    <Link to="/pricing">
                      <Button variant="outline" size="sm" className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                        <AlertCircle className="w-4 h-4" />
                        Upgrade Plan
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Applied', value: totalApplied, icon: Briefcase, color: 'from-blue-500 to-blue-600' },
            { label: 'Interviewed', value: interviewed, icon: Users, color: 'from-purple-500 to-purple-600' },
            { label: 'Offers', value: offered, icon: CheckCircle2, color: 'from-green-500 to-green-600' },
            { label: 'In Progress', value: pending, icon: Clock, color: 'from-amber-500 to-amber-600' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
            >
              <Card hover className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                      <stat.icon className="w-5 h-5 text-white" />
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="font-display text-3xl text-text-primary mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-text-secondary">
                    {stat.label}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text-primary">
                  Recent Applications
                </h2>
                <Link to="/applications" className="text-sm text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-6 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4 animate-pulse">
                        <div className="w-12 h-12 rounded-lg bg-zinc-800" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-1/3 bg-zinc-800 rounded" />
                          <div className="h-3 w-1/4 bg-zinc-800 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : applications.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-zinc-600" />
                    </div>
                    <h3 className="text-text-primary font-medium mb-2">No applications yet</h3>
                    <p className="text-text-secondary text-sm mb-4">
                      Start applying to jobs to track your progress
                    </p>
                    <Link to="/jobs">
                      <Button size="sm">Find Jobs</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-border-subtle">
                    {applications.map((app, i) => (
                      <motion.div
                        key={app.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        className="px-6 py-4 hover:bg-bg-card-hover transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-6 h-6 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-text-primary truncate">
                                {app.job?.title || 'Software Engineer'}
                              </span>
                              <Badge className={getStatusColor(app.status)}>
                                {app.status}
                              </Badge>
                            </div>
                            <div className="text-sm text-text-secondary">
                              {app.job?.company || 'Company'} · {formatRelativeTime(app.appliedAt)}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-text-muted" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-text-primary mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <Link to="/jobs" className="block">
                    <Button variant="secondary" className="w-full justify-start">
                      <Briefcase className="w-4 h-4" />
                      Browse Jobs
                    </Button>
                  </Link>
                  <Link to="/resume" className="block">
                    <Button variant="secondary" className="w-full justify-start">
                      <FileText className="w-4 h-4" />
                      Upload Resume
                    </Button>
                  </Link>
                  <Link to="/pricing" className="block">
                    <Button variant="secondary" className="w-full justify-start">
                      <Zap className="w-4 h-4" />
                      Upgrade Plan
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-zinc-900 to-zinc-800 border-zinc-700">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-black" />
                  </div>
                  <div>
                    <h3 className="font-medium text-text-primary">Pro Tips</h3>
                    <p className="text-xs text-text-secondary">Get more out of AutoApply</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    Complete your profile for better job matches
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    Upload multiple resume versions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    Customize AI messages for each application
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
