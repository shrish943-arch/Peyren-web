'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ArrowRight } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { user, profile, createProfile, refreshProfile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [choosingRole, setChoosingRole] = useState(false);
  const [role, setRole] = useState<'owner' | 'tenant'>('owner');
  const [inserting, setInserting] = useState(false);

  useEffect(() => {
    // Read pre-selected role from sessionStorage only on the client.
    const saved = sessionStorage.getItem('peyren_google_role');
    if (saved === 'owner' || saved === 'tenant') {
      setRole(saved);
    }
  }, []);

  useEffect(() => {
    // Wait until the auth session and profile have finished loading before deciding anything.
    if (authLoading) return;

    const handleAuth = async () => {
      try {
        await refreshProfile();
        if (profile) {
          router.push(profile.role === 'owner' ? '/owner-dashboard' : '/tenant-dashboard');
          return;
        }
        if (!user) {
          setError('Unable to sign in. Please try again.');
          setLoading(false);
          return;
        }
        // Signed in via Google but no profile row exists: ask for role, then insert.
        setChoosingRole(true);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign-in failed.');
        setLoading(false);
      }
    };

    handleAuth();
  }, [authLoading, user, profile, refreshProfile, router]);

  const handleChooseRole = async (r: 'owner' | 'tenant') => {
    if (!user) return;
    setRole(r);
    setError('');
    setInserting(true);
    try {
      const full_name =
        sessionStorage.getItem('peyren_google_full_name') ?? user.user_metadata?.full_name ?? '';
      const email = user.email ?? '';
      const { error } = await createProfile({
        id: user.id,
        role: r,
        full_name,
        email,
      });
      if (error) {
        setError(error.message ?? 'Failed to create profile.');
        setInserting(false);
        return;
      }
      sessionStorage.removeItem('peyren_google_role');
      sessionStorage.removeItem('peyren_google_full_name');
      router.push(r === 'owner' ? '/owner-dashboard' : '/tenant-dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create profile.');
      setInserting(false);
    }
  };

  if (loading) {
    return (
      <div className="auth">
        <div className="dark">
          <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
            <i>▥</i>peyren
          </a>
          <div>
            <div className="lab">Signing in…</div>
            <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>One moment</h1>
            <p className="m">Completing your sign-in with Google.</p>
          </div>
        </div>
        <div className="form">
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Signing in…</h1>
          <p className="m">Please wait while we finish signing you in.</p>
        </div>
      </div>
    );
  }

  if (choosingRole) {
    if (!user) {
      return (
        <div className="auth">
          <div className="dark">
            <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
              <i>▥</i>peyren
            </a>
            <div>
              <div className="lab">Sign in required</div>
              <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Please sign in again.</h1>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="auth">
        <div className="dark">
          <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
            <i>▥</i>peyren
          </a>
          <div>
            <div className="lab">Choose your role</div>
            <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>
              Welcome to Peyren, {user.user_metadata?.full_name || 'there'}
            </h1>
            <p className="m">Are you an owner or a tenant?</p>
            <div className={`roles ${role === 'tenant' ? 't' : ''}`}>
              {['Owner', 'Tenant'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={role === r.toLowerCase() ? 'on' : ''}
                  onClick={() => handleChooseRole(r.toLowerCase() as 'owner' | 'tenant')}
                  disabled={inserting}
                >
                  {r}
                </button>
              ))}
            </div>
            {error && (
              <p className="m" style={{ color: 'var(--rust)', textAlign: 'center', marginTop: '12px' }}>
                {error}
              </p>
            )}
          </div>
        </div>
        <div className="form">
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Choose your role</h1>
          <p className="m">
            {inserting ? 'Creating your account…' : 'Select whether you own or rent a property.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth">
      <div className="dark">
        <a href="/" className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
          <i>▥</i>peyren
        </a>
        <div>
          <div className="lab">Signed in</div>
          <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Welcome back.</h1>
          <p className="m">Redirecting you to your dashboard.</p>
        </div>
      </div>
      <div className="form">
        <h1 style={{ fontSize: '34px', marginBlock: '20px 8px' }}>Redirecting…</h1>
        <p className="m">{error || 'You will be taken to your dashboard shortly.'}</p>
      </div>
    </div>
  );
}
