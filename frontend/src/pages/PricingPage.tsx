import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  CreditCard, 
  Smartphone,
  Sparkles,
  Shield,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, Button, Badge } from '../components';
import { plansApi } from '../lib/api';
import { cn } from '../lib/utils';
import type { Plan, UserPlan } from '../types';

const defaultPlans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 9,
    applicationsAllowed: 25,
    durationDays: 30,
    description: 'Perfect for testing the waters',
    isActive: true,
    isDefault: false,
    currency: 'usd',
    features: {
      aiMessages: true,
      prioritySupport: false,
      analytics: false,
      saveJobs: false,
      apiAccess: false,
    },
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    applicationsAllowed: 100,
    durationDays: 30,
    description: 'Most popular for serious job seekers',
    isActive: true,
    isDefault: false,
    currency: 'usd',
    features: {
      aiMessages: true,
      prioritySupport: true,
      analytics: true,
      saveJobs: true,
      apiAccess: false,
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 79,
    applicationsAllowed: 500,
    durationDays: 30,
    description: 'Maximum job search efficiency',
    isActive: true,
    isDefault: false,
    currency: 'usd',
    features: {
      aiMessages: true,
      prioritySupport: true,
      analytics: true,
      saveJobs: true,
      apiAccess: true,
    },
  },
];

const featureList = [
  { key: 'aiMessages', label: 'AI-generated messages' },
  { key: 'prioritySupport', label: 'Priority support' },
  { key: 'analytics', label: 'Application analytics' },
  { key: 'saveJobs', label: 'Save jobs for later' },
  { key: 'apiAccess', label: 'API access' },
];

export function PricingPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>(defaultPlans);
  const [currentPlan, setCurrentPlan] = useState<UserPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, currentPlanRes] = await Promise.all([
          plansApi.list(),
          plansApi.getCurrent(),
        ]);
        
        if (plansRes.success && plansRes.data) {
          setPlans(plansRes.data);
        }
        if (currentPlanRes.success && currentPlanRes.data) {
          setCurrentPlan(currentPlanRes.data);
        }
      } catch (error) {
        console.error('Failed to fetch plans:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubscribe = async (planId: string) => {
    setSelectedPlan(planId);
    setIsProcessing(true);

    try {
      if (paymentMethod === 'card') {
        const response = await plansApi.createPaymentIntent(planId);
        if (response.success && response.data) {
          alert('Stripe payment would be initiated here with client secret: ' + response.data.clientSecret);
        }
      } else {
        const response = await plansApi.createUpiPayment(planId);
        if (response.success && response.data) {
          alert('UPI payment QR code would be displayed here');
        }
      }
    } catch (error) {
      console.error('Payment error:', error);
    } finally {
      setIsProcessing(false);
      setSelectedPlan(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl text-text-primary mb-4">
            Choose Your <span className="gradient-text">Plan</span>
          </h1>
          <p className="text-text-secondary text-lg">
            Select the plan that fits your job search needs. Upgrade or downgrade anytime.
          </p>
        </div>

        {currentPlan && (
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-amber-500/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <span className="font-medium text-amber-400">Current Plan</span>
                  </div>
                  <h3 className="text-xl font-semibold text-text-primary">
                    {currentPlan.plan?.name || 'Pro'}
                  </h3>
                  <p className="text-text-secondary text-sm mt-1">
                    {currentPlan.applicationsRemaining} applications remaining
                  </p>
                </div>
                <Button variant="outline" className="border-amber-500/30 text-amber-400">
                  Manage Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card
                className={cn(
                  'h-full relative',
                  plan.name === 'Pro' 
                    ? 'bg-gradient-to-b from-amber-500/10 to-bg-card border-amber-500/30' 
                    : ''
                )}
              >
                {plan.name === 'Pro' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-black">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardContent className="p-6 h-full flex flex-col">
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold text-text-primary mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-text-secondary text-sm">
                      {plan.description}
                    </p>
                  </div>

                  <div className="mb-6">
                    <span className="font-display text-5xl text-text-primary">
                      ${plan.price}
                    </span>
                    <span className="text-text-secondary">/month</span>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-amber-400 font-medium">
                        {plan.applicationsAllowed} applications
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8 flex-1">
                    {featureList.map((feature) => {
                      const isIncluded = plan.features?.[feature.key as keyof typeof plan.features];
                      return (
                        <div
                          key={feature.key}
                          className={cn(
                            'flex items-center gap-2 text-sm',
                            isIncluded ? 'text-text-primary' : 'text-text-muted'
                          )}
                        >
                          <CheckCircle2
                            className={cn(
                              'w-4 h-4 flex-shrink-0',
                              isIncluded ? 'text-amber-400' : 'text-text-muted'
                            )}
                          />
                          {feature.label}
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    className="w-full"
                    variant={plan.name === 'Pro' ? 'primary' : 'secondary'}
                    onClick={() => handleSubscribe(plan.id)}
                    isLoading={selectedPlan === plan.id && isProcessing}
                    disabled={currentPlan?.plan?.name === plan.name}
                  >
                    {currentPlan?.plan?.name === plan.name ? 'Current Plan' : 'Subscribe'}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-text-primary mb-2">
                  Payment Methods
                </h3>
                <p className="text-text-secondary">
                  Choose your preferred payment method
                </p>
              </div>

              <div className="flex items-center justify-center gap-4 mb-8">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={cn(
                    'flex items-center gap-3 px-6 py-3 rounded-lg border transition-all',
                    paymentMethod === 'card'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                      : 'bg-bg-card border-border text-text-secondary hover:text-text-primary'
                  )}
                >
                  <CreditCard className="w-5 h-5" />
                  Credit/Debit Card
                </button>
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={cn(
                    'flex items-center gap-3 px-6 py-3 rounded-lg border transition-all',
                    paymentMethod === 'upi'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                      : 'bg-bg-card border-border text-text-secondary hover:text-text-primary'
                  )}
                >
                  <Smartphone className="w-5 h-5" />
                  UPI (India)
                </button>
              </div>

              <div className="flex items-center justify-center gap-3 text-sm text-text-muted">
                <Shield className="w-4 h-4" />
                <span>Secure payments powered by Stripe</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-text-muted text-sm">
          <p>All plans include a 7-day money-back guarantee.</p>
          <p className="mt-1">Need a custom plan? Contact us for enterprise pricing.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
