'use client';
import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Mail, Lock, User, LogIn, AlertCircle, Building2 } from 'lucide-react';

interface Props {
  onSwitchToLogin: () => void;
}

export default function RegisterForm({ onSwitchToLogin }: Props) {
  const { signUp, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'owner' | 'tenant'>('owner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signUp(email, password, fullName, role);
    if (error) setError(error.message);
    setLoading(false);
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Create account</h2>
        <p className="text-sm text-muted-foreground">Join Peyren today</p>
      </div>

      {error && (
        <div className="mb-6 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="label-text">Full name</label>
          <div className="relative">
            <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              className="input-field w-full pl-10 pr-4 py-3 text-sm"
              disabled={loading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="label-text">Email address</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field w-full pl-10 pr-4 py-3 text-sm"
              disabled={loading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="label-text">Password</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="input-field w-full pl-10 pr-4 py-3 text-sm"
              disabled={loading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="label-text">I am a</label>
          <div className={`roles ${role === 'tenant' ? 't' : ''}`}>
            {['Owner', 'Tenant'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r.toLowerCase() as 'owner' | 'tenant')}
                className={`btn-ghost ${role === r.toLowerCase() ? 'on' : ''}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn w-full disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <div className="mt-6 relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase font-bold text-muted-foreground">
          <span className="bg-card px-4">Or continue with</span>
        </div>
      </div>

      <button
        onClick={handleGoogle}
        disabled={loading}
        className="mt-4 btn-ghost w-full border border-border text-sm"
      >
        <LogIn size={18} className="mr-3" /> Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <button onClick={onSwitchToLogin} className="text-primary font-medium hover:underline">
          Log in
        </button>
      </p>
    </div>
  );
}