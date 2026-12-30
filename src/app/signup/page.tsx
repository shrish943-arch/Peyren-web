'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function SignupPage() {
  const { signUp, signInWithGoogle, profile } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'owner' | 'tenant'>('owner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      router.push(profile.role === 'owner' ? '/owner-dashboard' : '/tenant-dashboard');
    }
  }, [profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signUp(email, password, fullName, role);
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    sessionStorage.setItem('peyren_google_role', role);
    sessionStorage.setItem('peyren_google_full_name', fullName);
    const { error } = await signInWithGoogle();
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const toLogin = () => {
    document.documentElement.dataset.dir = 'down';
    router.push('/login');
  };

  return (
    <div className="auth">
      <div className="dark">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
          <i>▥</i>peyren
        </a>
        <div>
          <div className="lab">Start in three steps</div>
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>A better way to manage rent.</h1>
          <p className="m">Set up your account now. Your flats, readings and bills will have one home.</p>
          <div className="c mt">
            <div className="row"><span><b>01</b> Create your account</span><span className="st">Owner or tenant</span></div>
            <div className="row"><span><b>02</b> Set up or join</span><span className="st">Building or flat</span></div>
            <div className="row"><span><b>03</b> Manage rentals</span><span className="st">Readings and bills</span></div>
          </div>
        </div>
        <div className="lab">New here? Welcome to Peyren</div>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <a href="/" style={{ textDecoration: 'none', color: 'inherit' }}>← Back to Peyren</a>
        <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Create your account</h1>
        <p className="m">Choose how you'll use Peyren.</p>
        <div className={`roles ${role === 'tenant' ? 't' : ''}`}>
          {['Owner', 'Tenant'].map((r) => (
            <button
              key={r}
              type="button"
              className={role === r.toLowerCase() ? 'on' : ''}
              onClick={() => setRole(r.toLowerCase() as 'owner' | 'tenant')}
            >
              {r}
            </button>
          ))}
        </div>
        <button type="button" className="full" onClick={handleGoogle}>
          <b>G</b> Continue with Google
        </button>
        <p className="m" style={{ textAlign: 'center' }}>or continue with email</p>
        {error && (
          <p className="m" style={{ color: 'var(--rust)', textAlign: 'center', marginBottom: '8px' }}>
            {error}
          </p>
        )}
        <label>Full name</label>
        <input
          placeholder="Enter your name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={loading}
        />
        <label>Email address</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
        <label>Password</label>
        <input
          type="password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        <button className="btn" type="submit" disabled={loading}>
          Create account <ArrowRight size={16} style={{ marginLeft: '6px' }} />
        </button>
        <p style={{ textAlign: 'center', marginTop: '12px' }}>
          Already have an account?{' '}
          <a href="#" style={{ color: 'var(--rust)', fontWeight: 700, textDecoration: 'none' }} onClick={toLogin}>
            Log in
          </a>
        </p>
      </form>
    </div>
  );
}
