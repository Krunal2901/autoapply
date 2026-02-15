import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Clock, 
  Filter,
  X,
  ChevronRight,
  Sparkles,
  Building2,
  Globe
} from 'lucide-react';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, Button, Input, Badge } from '../components';
import { jobsApi } from '../lib/api';
import { formatRelativeTime, getMatchScoreColor, formatCurrency } from '../lib/utils';
import type { Job } from '../types';

const jobTypes = ['All', 'Full-time', 'Part-time', 'Contract', 'Internship'];
const locations = ['All', 'Remote', 'On-site', 'Hybrid'];

const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Senior Frontend Engineer',
    company: 'Stripe',
    location: 'San Francisco, CA',
    locationType: 'hybrid',
    salaryMin: 150000,
    salaryMax: 220000,
    salaryCurrency: 'USD',
    jobType: 'Full-time',
    description: 'We are looking for a Senior Frontend Engineer to join our team...',
    matchScore: 92,
    isFeatured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Full Stack Developer',
    company: 'Airbnb',
    location: 'Remote',
    locationType: 'remote',
    salaryMin: 120000,
    salaryMax: 180000,
    salaryCurrency: 'USD',
    jobType: 'Full-time',
    description: 'Join our engineering team to build amazing experiences...',
    matchScore: 87,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'React Native Developer',
    company: 'Shopify',
    location: 'Ottawa, Canada',
    locationType: 'onsite',
    salaryMin: 100000,
    salaryMax: 150000,
    salaryCurrency: 'USD',
    jobType: 'Full-time',
    description: 'Build the future of commerce with us...',
    matchScore: 78,
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Backend Engineer - Python',
    company: 'Netflix',
    location: 'Los Angeles, CA',
    locationType: 'hybrid',
    salaryMin: 180000,
    salaryMax: 280000,
    salaryCurrency: 'USD',
    jobType: 'Full-time',
    description: 'Help us build the entertainment platform of the future...',
    matchScore: 85,
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'DevOps Engineer',
    company: 'Spotify',
    location: 'Stockholm, Sweden',
    locationType: 'remote',
    salaryMin: 90000,
    salaryMax: 140000,
    salaryCurrency: 'USD',
    jobType: 'Full-time',
    description: 'Join our infrastructure team...',
    matchScore: 72,
    createdAt: new Date().toISOString(),
  },
];

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const params: Record<string, string | number | undefined> = {
          page: 1,
          limit: 20,
        };
        
        if (searchQuery) params.search = searchQuery;
        if (selectedType !== 'All') params.jobType = selectedType;
        if (selectedLocation !== 'All') params.locationType = selectedLocation.toLowerCase();

        const response = await jobsApi.list(params);
        if (response.success && response.data?.jobs) {
          setJobs(response.data.jobs);
        } else {
          setJobs(mockJobs);
        }
      } catch {
        setJobs(mockJobs);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [searchQuery, selectedType, selectedLocation]);

  const filteredJobs = jobs.filter(job => {
    if (selectedType !== 'All' && job.jobType !== selectedType) return false;
    if (selectedLocation !== 'All') {
      const loc = selectedLocation.toLowerCase();
      if (loc === 'remote' && job.locationType !== 'remote') return false;
      if (loc === 'on-site' && job.locationType !== 'onsite') return false;
      if (loc === 'hybrid' && job.locationType !== 'hybrid') return false;
    }
    return true;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-text-primary mb-1">
              Find Jobs
            </h1>
            <p className="text-text-secondary">
              Discover opportunities that match your profile
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden"
          >
            <Filter className="w-4 h-4" />
            Filters
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className={`lg:w-80 space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium text-text-primary mb-4">Filters</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-text-secondary mb-2 block">Job Type</label>
                    <div className="flex flex-wrap gap-2">
                      {jobTypes.map((type) => (
                        <button
                          key={type}
                          onClick={() => setSelectedType(type)}
                          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            selectedType === type
                              ? 'bg-amber-500 text-black'
                              : 'bg-bg-secondary text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-text-secondary mb-2 block">Location Type</label>
                    <div className="flex flex-wrap gap-2">
                      {locations.map((loc) => (
                        <button
                          key={loc}
                          onClick={() => setSelectedLocation(loc)}
                          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            selectedLocation === loc
                              ? 'bg-amber-500 text-black'
                              : 'bg-bg-secondary text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex-1 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
              <input
                type="text"
                placeholder="Search jobs, companies, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-bg-card border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all"
              />
            </div>

            <div className="flex items-center justify-between text-sm text-text-secondary">
              <span>{filteredJobs.length} jobs found</span>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>AI Matched</span>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-3">
                        <div className="h-5 w-1/2 bg-zinc-800 rounded" />
                        <div className="h-4 w-1/3 bg-zinc-800 rounded" />
                        <div className="h-4 w-1/4 bg-zinc-800 rounded" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-zinc-600" />
                  </div>
                  <h3 className="text-text-primary font-medium mb-2">No jobs found</h3>
                  <p className="text-text-secondary text-sm">
                    Try adjusting your filters or search query
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job, i) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <Card 
                      hover 
                      className={`cursor-pointer ${selectedJob?.id === job.id ? 'ring-2 ring-amber-500' : ''}`}
                      onClick={() => setSelectedJob(job)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-7 h-7 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div>
                                <h3 className="font-semibold text-text-primary mb-1">
                                  {job.title}
                                </h3>
                                <p className="text-text-secondary">
                                  {job.company}
                                </p>
                              </div>
                              {job.matchScore && (
                                <div className={`text-right ${getMatchScoreColor(job.matchScore)}`}>
                                  <div className="text-2xl font-bold">{job.matchScore}%</div>
                                  <div className="text-xs">match</div>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {job.location || 'Remote'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Briefcase className="w-4 h-4" />
                                {job.jobType}
                              </span>
                              {job.salaryMin && job.salaryMax && (
                                <span className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  {formatCurrency(job.salaryMin)} - {formatCurrency(job.salaryMax)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-3">
                              {job.locationType && (
                                <Badge variant={job.locationType === 'remote' ? 'success' : 'info'}>
                                  <Globe className="w-3 h-3 mr-1" />
                                  {job.locationType}
                                </Badge>
                              )}
                              {job.isFeatured && (
                                <Badge variant="warning">
                                  <Sparkles className="w-3 h-3 mr-1" />
                                  Featured
                                </Badge>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-text-muted" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence>
            {selectedJob && (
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
                        onClick={() => setSelectedJob(null)}
                        className="text-text-muted hover:text-text-primary"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center mb-4">
                      <Building2 className="w-8 h-8 text-amber-400" />
                    </div>

                    <h2 className="text-xl font-semibold text-text-primary mb-1">
                      {selectedJob.title}
                    </h2>
                    <p className="text-text-secondary mb-4">{selectedJob.company}</p>

                    {selectedJob.matchScore && (
                      <div className="p-4 rounded-lg bg-gradient-to-r from-amber-500/10 to-amber-600/5 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-5 h-5 text-amber-400" />
                          <span className="font-medium text-text-primary">Why this matches</span>
                        </div>
                        <p className="text-sm text-text-secondary">
                          {selectedJob.matchScore}% match based on your skills and experience
                        </p>
                      </div>
                    )}

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm">
                        <MapPin className="w-4 h-4 text-text-muted" />
                        <span className="text-text-secondary">{selectedJob.location}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Briefcase className="w-4 h-4 text-text-muted" />
                        <span className="text-text-secondary">{selectedJob.jobType}</span>
                      </div>
                      {selectedJob.salaryMin && selectedJob.salaryMax && (
                        <div className="flex items-center gap-3 text-sm">
                          <DollarSign className="w-4 h-4 text-text-muted" />
                          <span className="text-text-secondary">
                            {formatCurrency(selectedJob.salaryMin)} - {formatCurrency(selectedJob.salaryMax)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-sm">
                        <Clock className="w-4 h-4 text-text-muted" />
                        <span className="text-text-secondary">
                          {formatRelativeTime(selectedJob.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h3 className="font-medium text-text-primary mb-2">Description</h3>
                      <p className="text-sm text-text-secondary leading-relaxed line-clamp-6">
                        {selectedJob.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Button className="w-full">
                        <Sparkles className="w-4 h-4" />
                        Apply with AI Message
                      </Button>
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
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
