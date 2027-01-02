'use client';
import DashboardLayout from '../components/DashboardLayout';
import Settings from '@/app/components/Settings';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <Settings role="owner" />
    </DashboardLayout>
  );
}
