'use client';
import React from 'react';
import DashShell from '@/app/components/DashShell';

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  return <DashShell role="tenant">{children}</DashShell>;
}
