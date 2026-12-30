'use client';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import OTPVerificationCard from './OTPVerificationCard';
import { AlertCircle, Phone } from 'lucide-react';

export default function PhoneVerificationOnboarding() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (user && profile && !profile.phone_verified) {
      setOpen(true);
    }
  }, [user, profile]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />
      <div className="relative w-full max-w-md mx-4 clay-surface p-0 rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-primary p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Phone size={24} className="text-white" />
            <h2 className="text-white font-bold text-lg">Verify your phone</h2>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="text-white/70 hover:text-white"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-warning mt-1 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Phone verification required</p>
              <p className="text-sm text-muted-foreground">
                To access all features, please verify your phone number. This is a one-time step.
              </p>
            </div>
          </div>

          <OTPVerificationCard
            phone={profile?.phone ?? ''}
            onVerified={() => setOpen(false)}
            className="mt-4"
          />
        </div>
      </div>
    </div>
  );
}