'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Settings from '@/app/components/Settings';
import PhoneVerificationOnboarding from '@/app/components/auth/PhoneVerificationOnboarding';

const MENU = {
  owner: [['⌂', 'Overview'], ['▤', 'Buildings'], ['♙', 'Tenants'], ['◴', 'Meter readings'], ['₹', 'Bills & rent'], ['▢', 'Chat']],
  tenant: [['⌂', 'Overview'], ['◉', 'Send reading'], ['₹', 'Bill history'], ['▢', 'Chat']],
};

// Menu items that have a page.
const PAGES: Record<'owner' | 'tenant', Record<string, string>> = {
  owner: { Buildings: 'buildings', Tenants: 'tenants', 'Meter readings': 'readings', 'Bills & rent': 'bills', Chat: 'chat' },
  tenant: { 'Send reading': 'reading', 'Bill history': 'bills', Chat: 'chat' },
};

export default function DashShell({ role, children }: { role: 'owner' | 'tenant'; children: React.ReactNode }) {
  const { profile, loading, signOut } = useAuth();
  const path = usePathname();
  const [win, setWin] = useState<{ x: number; y: number } | null>(null);
  const [closing, setClosing] = useState(false);

  // The settings window grows out of the button and shrinks back into it.
  const openSettings = (button: HTMLElement) => {
    const icon = (button.querySelector('i') ?? button).getBoundingClientRect();
    setClosing(false);
    setWin({ x: icon.left + icon.width / 2 - window.innerWidth / 2, y: icon.top + icon.height / 2 - window.innerHeight / 2 });
  };
  const closeSettings = () => {
    setClosing(true);
    setTimeout(() => setWin(null), 420);
  };
  useEffect(() => {
    if (!win) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && closeSettings();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [win]);
  const router = useRouter();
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
        {MENU[role].map(([icon, label], i) => {
          const href = i === 0 ? home : PAGES[role][label] ? `${home}/${PAGES[role][label]}` : '';
          const on = i === 0 ? path === home || path.endsWith('/overview') : path.startsWith(href);
          return href ? (
            <Link key={label} href={href} className={`dash-item ${on ? 'on' : ''}`}><i>{icon}</i><span>{label}</span></Link>
          ) : (
            <button key={label} type="button" className="dash-item" disabled title={`${label}: coming soon`}>
              <i>{icon}</i><span>{label} · soon</span>
            </button>
          );
        })}
        <button type="button" className={`dash-item dash-end ${win ? 'on' : ''}`} aria-haspopup="dialog" onClick={(e) => openSettings(e.currentTarget)}><i>⚙</i><span>Settings</span></button>
        <button type="button" className="dash-item" onClick={async () => { await signOut(); router.replace('/login'); }}><i>⇥</i><span>Log out</span></button>
      </nav>
      <div className="dash-main">{children}</div>
      {win && (
        <div className={`clay-back set-back ${closing ? 'closing' : ''}`} onClick={closeSettings}>
          <div className="clay clay-win set-win" role="dialog" aria-modal="true" aria-label="Settings" style={{ '--x': `${win.x}px`, '--y': `${win.y}px` } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
            <button type="button" autoFocus className="clay-chip set-close" aria-label="Close settings" onClick={closeSettings}>✕</button>
            <Settings role={role} />
          </div>
        </div>
      )}
      <PhoneVerificationOnboarding />
    </div>
  );
}
