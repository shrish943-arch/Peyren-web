'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import SettingsPanel from '@/app/components/ui/SettingsPanel';
import PhoneVerificationOnboarding from '@/app/components/auth/PhoneVerificationOnboarding';

const MENU = {
  owner: [['⌂', 'Overview'], ['▤', 'Buildings'], ['♙', 'Tenants'], ['◴', 'Meter readings'], ['₹', 'Bills & rent'], ['▢', 'Chat']],
  tenant: [['⌂', 'Overview'], ['◉', 'Send reading'], ['₹', 'Bill history'], ['▢', 'Chat']],
};

export default function DashShell({ role, children }: { role: 'owner' | 'tenant'; children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState(false);
  const home = `/${role}-dashboard`;

  // Send signed-out visitors to log in, and each role to its own dashboard.
  useEffect(() => {
    if (loading) return;
    if (!profile) router.replace('/login');
    else if (profile.role !== role) router.replace(`/${profile.role}-dashboard`);
  }, [loading, profile, role, router]);

  return (
    <div className="dash">
      <nav className="dash-side" aria-label="Dashboard menu">
        <div className="dash-item dash-logo"><i>▥</i><span>peyren</span></div>
        {MENU[role].map(([icon, label], i) =>
          i === 0 ? (
            <Link key={label} href={home} className="dash-item on"><i>{icon}</i><span>{label}</span></Link>
          ) : (
            <button key={label} type="button" className="dash-item" disabled title={`${label}: coming soon`}>
              <i>{icon}</i><span>{label} · soon</span>
            </button>
          )
        )}
        <button type="button" className="dash-item dash-end" onClick={() => setSettings(true)}><i>⚙</i><span>Settings</span></button>
        <button type="button" className="dash-item" onClick={async () => { await signOut(); router.replace('/login'); }}><i>⇥</i><span>Log out</span></button>
      </nav>
      <div className="dash-main">{children}</div>
      {settings && <SettingsPanel open={true} onClose={() => setSettings(false)} role={role} />}
      <PhoneVerificationOnboarding />
    </div>
  );
}
