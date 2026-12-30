'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/app/components/ui/AppLogo';
import { useAuth } from '@/lib/auth-context';
import { LogOut, LayoutDashboard, FileText, Receipt, MessageCircle, Settings } from 'lucide-react';

const navItems = [
  { id: 'nav-overview', icon: LayoutDashboard, label: 'Overview', href: '/tenant-dashboard', exists: true },
  { id: 'nav-reading', icon: FileText, label: 'Send reading', href: '/tenant-dashboard/reading', exists: false },
  { id: 'nav-bills', icon: Receipt, label: 'Bill history', href: '/tenant-dashboard/bills', exists: false },
  { id: 'nav-chat', icon: MessageCircle, label: 'Chat', href: '/tenant-dashboard/chat', exists: false },
  { id: 'nav-settings', icon: Settings, label: 'Settings', href: '/tenant-dashboard/settings', exists: false },
];

interface Props {
  mobileOpen: boolean;
  onMobileClose: () => void;
  onOpenSettings: () => void;
}

export default function TenantSidebar({ mobileOpen, onMobileClose, onOpenSettings }: Props) {
  const pathname = usePathname();
  const { profile } = useAuth();
  const [hovered, setHovered] = useState(false);

  const expanded = hovered || mobileOpen;

  function isActive(href: string) {
    if (href === '/tenant-dashboard') return pathname === '/tenant-dashboard';
    return pathname.startsWith(href);
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`fixed top-0 left-0 h-dvh z-40 bg-card border-r border-border flex flex-col transition-all duration-250 ease-in-out overflow-hidden
        ${expanded ? 'w-60' : 'w-16'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      <div className="flex items-center h-16 border-b border-border flex-shrink-0 px-[14px] gap-3 overflow-hidden">
        <div className="flex-shrink-0"><AppLogo size={28} /></div>
        <span className={`font-bold text-base text-foreground tracking-tight whitespace-nowrap transition-all duration-250 ${expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
          Peyren
        </span>
      </div>

      <div className={`px-3 mb-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground whitespace-nowrap overflow-hidden transition-all duration-200 ${expanded ? 'opacity-100 h-auto' : 'opacity-0 h-0 mb-0'}`}>
        Tenant workspace
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 scrollbar-hide">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.id}
              href={item.exists ? item.href : '#'}
              onClick={item.exists ? onMobileClose : undefined}
              title={!expanded ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all duration-150
                ${!item.exists ? 'text-muted-foreground/50 cursor-not-allowed' : active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
              `}
            >
              <div className="flex-shrink-0"><item.icon size={17} /></div>
              <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-250 ${expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
                {item.label}
              </span>
              {!item.exists && (
                <span className="ml-auto text-[10px] text-muted-foreground/50 whitespace-nowrap">Coming soon</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3 flex-shrink-0">
        <button
          type="button"
          onClick={() => { onMobileClose(); onOpenSettings(); }}
          title="Settings"
          className="w-full flex items-center gap-3 overflow-hidden rounded-xl p-1 -m-1 hover:bg-muted transition-colors text-left"
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0 overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover rounded-full" />
            ) : (
              initials
            )}
          </div>
          <div className={`flex-1 min-w-0 transition-all duration-250 ${expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
            <div className="text-xs font-semibold text-foreground truncate">{profile?.full_name ?? '—'}</div>
            <div className="text-xs text-muted-foreground truncate capitalize">{profile?.role ?? ''}</div>
          </div>
          <Settings size={14} className={`text-muted-foreground flex-shrink-0 transition-all duration-250 ${expanded ? 'opacity-100' : 'opacity-0 w-0'}`} />
        </button>
      </div>

      <div className="mt-auto p-3 border-t border-border">
        <button
          type="button"
          className="w-full flex items-center gap-3 overflow-hidden rounded-xl p-1 -m-1 hover:bg-muted transition-colors text-left"
          onClick={() => { onMobileClose(); }}
        >
          <LogOut size={17} className="flex-shrink-0" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-250 ${expanded ? 'opacity-100 w-auto' : 'opacity-0 w-0'}`}>
            Log out
          </span>
        </button>
      </div>
    </aside>
  );
}
