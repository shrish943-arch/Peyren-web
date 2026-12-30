'use client';
import React, { useState } from 'react';
import DashboardSidebar from './DashboardSidebar';
import SettingsPanel from '@/app/components/ui/SettingsPanel';
import PhoneVerificationOnboarding from '@/app/components/auth/PhoneVerificationOnboarding';

interface Props {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="app min-h-screen bg-background">
      <DashboardSidebar
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="max-w-screen-2xl mx-auto">{children}</div>
      </main>

      {settingsOpen && (
        <SettingsPanel open={true} onClose={() => setSettingsOpen(false)} role="owner" />
      )}

      <PhoneVerificationOnboarding />
    </div>
  );
}