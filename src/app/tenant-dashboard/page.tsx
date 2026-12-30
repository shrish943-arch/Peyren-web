import TenantLayout from '@/app/tenant-dashboard/components/TenantLayout';
import OverviewPage from '@/app/tenant-dashboard/overview/page';

export default function TenantDashboardPage() {
  return (
    <TenantLayout>
      <OverviewPage />
    </TenantLayout>
  );
}
