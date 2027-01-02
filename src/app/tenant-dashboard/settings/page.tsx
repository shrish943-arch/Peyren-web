'use client';
import TenantLayout from '../components/TenantLayout';
import Settings from '@/app/components/Settings';

export default function SettingsPage() {
  return (
    <TenantLayout>
      <Settings role="tenant" />
    </TenantLayout>
  );
}
