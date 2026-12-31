'use client';
import React from 'react';
import DashShell from '@/app/components/DashShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashShell role="owner">{children}</DashShell>;
}
