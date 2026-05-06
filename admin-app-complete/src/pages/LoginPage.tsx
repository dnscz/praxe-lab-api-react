import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.errors && typeof data.errors === 'object') {
        setErrors(Object.fromEntries(Object.entries(data.errors).map(([k, v]) => [k, (v as string[])[0]])));
      } else {
        toast.error(data?.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-0 border-grid flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fadeIn">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center glow-accent">
            <Zap size={18} className="text-surface-0" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-2xl text-text-primary">AdminKit</span>
        </div>

        <div className="bg-surface-1 border border-border rounded-2xl p-8">
          <h1 className="font-display font-bold text-xl text-text-primary mb-1">Sign in</h1>
          <p className="text-text-muted text-sm mb-7">Access your admin dashboard</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail size={14} />}
              error={errors.email}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              icon={<Lock size={14} />}
              error={errors.password}
              required
            />
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-text-muted hover:text-accent transition-colors">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" loading={loading} className="w-full justify-center mt-1">
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            No account?{' '}
            <Link to="/register" className="text-accent hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
