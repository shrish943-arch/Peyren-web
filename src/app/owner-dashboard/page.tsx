import DashboardLayout from '@/app/owner-dashboard/components/DashboardLayout';
import OverviewPage from '@/app/owner-dashboard/overview/page';

export default function OwnerDashboardPage() {
  return (
    <DashboardLayout>
      <OverviewPage />
    </DashboardLayout>
  );
}
