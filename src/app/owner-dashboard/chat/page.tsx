'use client';
import DashboardLayout from '../components/DashboardLayout';
import Chat from '@/app/components/Chat';

export default function ChatPage() {
  return (
    <DashboardLayout>
      <Chat role="owner" />
    </DashboardLayout>
  );
}
