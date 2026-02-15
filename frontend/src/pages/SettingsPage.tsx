import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Phone, 
  Link as LinkIcon, 
  Bell, 
  Shield,
  Trash2,
  Save,
  Loader2
} from 'lucide-react';
import { DashboardLayout } from '../components/Navbar';
import { Card, CardContent, CardHeader, Button, Input, Badge } from '../components';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../lib/api';
import type { Profile } from '../types';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    linkedinUrl: '',
    email: user?.email || '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const response = await profileApi.get();
        if (response.success && response.data) {
          setProfile(response.data);
          setFormData({
            name: response.data.parsedName || user?.name || '',
            phone: response.data.parsedPhone || user?.phone || '',
            linkedinUrl: response.data.parsedLinkedin || user?.linkedinUrl || '',
            email: user?.email || '',
          });
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    setSuccess('');
    
    try {
      await profileApi.update({
        parsedName: formData.name,
        parsedPhone: formData.phone,
        parsedLinkedin: formData.linkedinUrl,
      });
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-3xl text-text-primary mb-1">
            Settings
          </h1>
          <p className="text-text-secondary">
            Manage your account settings and preferences
          </p>
        </div>

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400"
          >
            {success}
          </motion.div>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center">
                <User className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">Profile Information</h2>
                <p className="text-sm text-text-secondary">Update your personal details</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                leftIcon={<User className="w-5 h-5" />}
                placeholder="John Doe"
              />
              <Input
                label="Email"
                value={formData.email}
                disabled
                leftIcon={<Mail className="w-5 h-5" />}
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                leftIcon={<Phone className="w-5 h-5" />}
                placeholder="+1 (555) 123-4567"
              />
              <Input
                label="LinkedIn URL"
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                leftIcon={<LinkIcon className="w-5 h-5" />}
                placeholder="linkedin.com/in/username"
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSave} isLoading={isSaving}>
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">Notifications</h2>
                <p className="text-sm text-text-secondary">Manage your email preferences</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: 'Application updates', description: 'Get notified when your application status changes', enabled: true },
                { label: 'New job matches', description: 'Receive emails when new jobs match your profile', enabled: true },
                { label: 'Weekly digest', description: 'Summary of your job search progress', enabled: false },
                { label: 'Marketing emails', description: 'Tips and product updates', enabled: false },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-3 border-b border-border-subtle last:border-0">
                  <div>
                    <div className="text-text-primary font-medium">{item.label}</div>
                    <div className="text-sm text-text-secondary">{item.description}</div>
                  </div>
                  <button
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      item.enabled ? 'bg-amber-500' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        item.enabled ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">Security</h2>
                <p className="text-sm text-text-secondary">Manage your account security</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="secondary" className="w-full justify-start">
              Change Password
            </Button>
            <Button variant="secondary" className="w-full justify-start">
              Enable Two-Factor Authentication
            </Button>
          </CardContent>
        </Card>

        <Card className="border-red-500/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">Danger Zone</h2>
                <p className="text-sm text-text-secondary">Irreversible account actions</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="danger" className="w-full justify-start" onClick={handleLogout}>
              Log Out
            </Button>
            <Button variant="ghost" className="w-full justify-start text-red-400 hover:bg-red-500/10">
              <Trash2 className="w-4 h-4" />
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
