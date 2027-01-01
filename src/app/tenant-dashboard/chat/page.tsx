'use client';
import TenantLayout from '../components/TenantLayout';
import Chat from '@/app/components/Chat';

export default function ChatPage() {
  return (
    <TenantLayout>
      <Chat role="tenant" />
    </TenantLayout>
  );
}
