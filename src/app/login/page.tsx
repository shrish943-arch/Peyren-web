'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { signIn, signInWithGoogle, profile } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    const { error } = await signIn(email, password);
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const toSignup = () => {
    document.documentElement.dataset.dir = 'up';
    router.push('/signup');
  };

  return (
    <div className="auth">
      <div className="dark">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
          <i>▥</i>peyren
        </a>
        <div>
          <div className="lab">Your month at a glance</div>
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Good to have you back.</h1>
          <p className="m">Pick up where you left off: check rent, readings and bills.</p>
          <div className="c mt">
            <div className="row"><span><b>01</b> December rent</span><span className="st">Paid ✓</span></div>
            <div className="row"><span><b>02</b> Meter photo</span><span className="st">Received ✓</span></div>
            <div className="row"><span><b>03</b> Electricity bill</span><span className="st">Ready ↗</span></div>
          </div>
        </div>
        <div className="lab">Built for Indian landlords and tenants</div>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <a href="/" style={{ textDecoration: 'none', color: 'inherit' }}>← Back to Peyren</a>
        <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Log in to Peyren</h1>
        <p className="m">Choose your role to continue.</p>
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
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
        <a href="#" style={{ display: 'block', textAlign: 'right', cursor: 'pointer' }} onClick={(e) => { e.preventDefault(); }}>
          Forgot password?
        </a>
        <button className="btn" type="submit" disabled={loading}>
          Log in <ArrowRight size={16} style={{ marginLeft: '6px' }} />
        </button>
        <p style={{ textAlign: 'center', marginTop: '12px' }}>
          New to Peyren?{' '}
          <a href="#" style={{ color: 'var(--rust)', fontWeight: 700, textDecoration: 'none' }} onClick={toSignup}>
            Create an account
          </a>
        </p>
      </form>
    </div>
  );
}
