import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Search, 
  FileText, 
  BarChart3, 
  Shield, 
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Target,
  Rocket
} from 'lucide-react';
import { Button } from '../components';

const features = [
  {
    icon: FileText,
    title: 'Smart Resume Parsing',
    description: 'AI extracts your skills, experience, and contact info in seconds. Edit and verify before we use it.',
  },
  {
    icon: Target,
    title: 'Intelligent Job Matching',
    description: 'Our AI finds jobs that match your profile with a compatibility score. Focus on opportunities that matter.',
  },
  {
    icon: Sparkles,
    title: 'Personalized Applications',
    description: 'Generate unique cold messages for each application. Stand out from generic cover letters.',
  },
  {
    icon: BarChart3,
    title: 'Track Everything',
    description: 'Monitor application status, response rates, and interview progress in one dashboard.',
  },
  {
    icon: Clock,
    title: 'Save 80%+ Time',
    description: 'Automate repetitive tasks. Apply to more jobs in less time while maintaining quality.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your data is encrypted and protected. We never share your information without consent.',
  },
];

const plans = [
  {
    name: 'Starter',
    price: 9,
    applications: 25,
    description: 'Perfect for testing the waters',
    features: [
      '25 job applications',
      'Resume parsing',
      'Basic job matching',
      'Application tracking',
      'Email support',
    ],
    popular: false,
  },
  {
    name: 'Pro',
    price: 29,
    applications: 100,
    description: 'Most popular choice for serious job seekers',
    features: [
      '100 job applications',
      'Advanced AI matching',
      'Custom messages',
      'Priority support',
      'Application analytics',
      'Save jobs for later',
    ],
    popular: true,
  },
  {
    name: 'Premium',
    price: 79,
    applications: 500,
    description: 'For maximum job search efficiency',
    features: [
      '500 job applications',
      'Everything in Pro',
      'Unlimited AI messages',
      'Agency features',
      'Dedicated support',
      'API access',
    ],
    popular: false,
  },
];

const stats = [
  { value: '80%+', label: 'Time Saved' },
  { value: '10K+', label: 'Jobs Applied' },
  { value: '45%', label: 'Higher Response Rate' },
  { value: '4.9/5', label: 'User Rating' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-primary">
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Zap className="w-5 h-5 text-black" />
              </div>
              <span className="font-display text-xl text-text-primary group-hover:text-amber-400 transition-colors">
                AutoApply
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/login" className="hidden sm:block text-sm text-text-secondary hover:text-text-primary transition-colors">
                Sign In
              </Link>
              <Link to="/register">
                <Button size="sm">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-bg-primary to-bg-primary" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djJoLTJ2LTJoMnptMC00aDJ2MmgtMnYtMnptLTQgNHYyaC0ydi0yaDJ6bTQtOGgydjJoLTJ2LTJ6bTgtOGgydjJoLTJ2LTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm mb-6">
                <Sparkles className="w-4 h-4" />
                AI-Powered Job Applications
              </span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl text-text-primary leading-tight mb-6"
            >
              Land Your Dream Job,{' '}
              <span className="gradient-text">Faster</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-10"
            >
              Upload your resume, let AI find matching positions, and auto-apply with personalized messages. 
              Cut your job search time by 80% while increasing response rates.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/register">
                <Button size="lg" className="min-w-[200px]">
                  <Rocket className="w-5 h-5" />
                  Start Free Trial
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" size="lg" className="min-w-[200px]">
                  View Pricing
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-transparent to-transparent z-10" />
            <div className="rounded-2xl border border-border-subtle bg-bg-card/50 backdrop-blur overflow-hidden shadow-2xl">
              <div className="p-1 bg-gradient-to-r from-amber-500/20 via-transparent to-amber-500/20">
                <div className="bg-bg-secondary rounded-xl p-8">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 flex items-center justify-center">
                        <Zap className="w-8 h-8 text-amber-400" />
                      </div>
                      <div>
                        <div className="h-4 w-48 bg-zinc-700 rounded mb-2" />
                        <div className="h-3 w-32 bg-zinc-800 rounded" />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-6">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-20 bg-zinc-800/50 rounded-lg border border-border" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="font-display text-4xl sm:text-5xl gradient-text mb-2">
                  {stat.value}
                </div>
                <div className="text-text-secondary">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl text-text-primary mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Powerful features designed to streamline your job search and maximize your chances of landing interviews.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="group p-6 rounded-xl bg-bg-card border border-border-subtle hover:border-amber-500/30 transition-all hover:bg-bg-card-hover"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl text-text-primary mb-4">
              Simple, <span className="gradient-text">Transparent</span> Pricing
            </h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Choose the plan that fits your job search needs. All plans include our core features.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`relative p-8 rounded-2xl border ${
                  plan.popular
                    ? 'bg-gradient-to-b from-amber-500/10 to-bg-card border-amber-500/30'
                    : 'bg-bg-card border-border-subtle'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-black text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-semibold text-text-primary mb-2">
                  {plan.name}
                </h3>
                <p className="text-text-secondary text-sm mb-4">
                  {plan.description}
                </p>
                <div className="mb-6">
                  <span className="font-display text-4xl text-text-primary">${plan.price}</span>
                  <span className="text-text-secondary">/month</span>
                </div>
                <div className="text-amber-400 font-medium mb-6">
                  {plan.applications} applications/month
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-text-secondary">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/register">
                  <Button
                    variant={plan.popular ? 'primary' : 'outline'}
                    className="w-full"
                  >
                    Get Started
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-900/20 via-bg-primary to-bg-primary" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl text-text-primary mb-4">
              Ready to Transform Your <span className="gradient-text">Job Search?</span>
            </h2>
            <p className="text-text-secondary text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of job seekers who have automated their applications and landed their dream jobs faster.
            </p>
            <Link to="/register">
              <Button size="lg">
                Start Your Free Trial
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-black" />
              </div>
              <span className="font-display text-lg text-text-primary">AutoApply</span>
            </div>
            <div className="text-text-muted text-sm">
              &copy; 2024 AutoApply. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
