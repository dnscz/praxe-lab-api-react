import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Zap, ArrowLeft } from 'lucide-react';
import { authApi } from '../api/auth';
import { Button, Input } from '../components/ui';
import toast from 'react-hot-toast';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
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
          {sent ? (
            <div className="text-center">
              <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail size={20} className="text-accent" />
              </div>
              <h1 className="font-display font-bold text-lg text-text-primary mb-2">Check your email</h1>
              <p className="text-text-muted text-sm mb-6">We sent a password reset link to <strong className="text-text-primary">{email}</strong></p>
              <Link to="/login" className="text-accent hover:underline text-sm">← Back to sign in</Link>
            </div>
          ) : (
            <>
              <h1 className="font-display font-bold text-xl text-text-primary mb-1">Reset password</h1>
              <p className="text-text-muted text-sm mb-7">Enter your email to receive a reset link</p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input label="Email" type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} icon={<Mail size={14} />} required />
                <Button type="submit" loading={loading} className="w-full justify-center">Send reset link</Button>
              </form>
              <p className="text-center mt-6">
                <Link to="/login" className="text-sm text-text-muted hover:text-accent transition-colors flex items-center justify-center gap-1">
                  <ArrowLeft size={13} /> Back to sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
