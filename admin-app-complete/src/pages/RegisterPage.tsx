import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Zap } from 'lucide-react';
import { authApi } from '../api/auth';
import { Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

export function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', password_confirmation: '' });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await authApi.register(form);
      toast.success('Account created! Please verify your email.');
      navigate('/login');
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.errors) setErrors(Object.fromEntries(Object.entries(data.errors).map(([k, v]) => [k, (v as string[])[0]])));
      else toast.error(data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-0 border-grid flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fadeIn">
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center glow-accent">
            <Zap size={18} className="text-surface-0" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-2xl text-text-primary">AdminKit</span>
        </div>

        <div className="bg-surface-1 border border-border rounded-2xl p-8">
          <h1 className="font-display font-bold text-xl text-text-primary mb-1">Create account</h1>
          <p className="text-text-muted text-sm mb-7">Get started with AdminKit</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="First name" placeholder="John" value={form.first_name} onChange={set('first_name')} icon={<User size={13} />} error={errors.first_name} required />
              <Input label="Last name" placeholder="Doe" value={form.last_name} onChange={set('last_name')} error={errors.last_name} required />
            </div>
            <Input label="Email" type="email" placeholder="you@company.com" value={form.email} onChange={set('email')} icon={<Mail size={14} />} error={errors.email} required />
            <Input label="Password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={set('password')} icon={<Lock size={14} />} error={errors.password} required />
            <Input label="Confirm password" type="password" placeholder="Repeat password" value={form.password_confirmation} onChange={set('password_confirmation')} icon={<Lock size={14} />} error={errors.password_confirmation} required />
            <Button type="submit" loading={loading} className="w-full justify-center mt-1">Create account</Button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
