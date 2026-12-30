'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { formatINR } from '@/lib/format';
import PhoneInput from './PhoneInput';
import OTPInput from './OTPInput';
import { Phone, CheckCircle2, AlertCircle, Loader2, Clock, Send } from 'lucide-react';

interface Props {
  phone?: string;
  onVerified: () => void;
  className?: string;
}

export default function OTPVerificationCard({ phone: initialPhone, onVerified, className }: Props) {
  const { user, profile, signIn, signUp } = useAuth();
  const [step, setStep] = useState<'phone' | 'otp' | 'verified'>('phone');
  const [phone, setPhone] = useState(initialPhone ?? '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [resendDisabled, setResendDisabled] = useState(false);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendTimer]);

  useEffect(() => {
    if (step === 'verified') {
      onVerified();
    }
  }, [step, onVerified]);

  const isValidPhone = () => {
    const digits = phone.replace(/\D/g, '');
    return digits.length === 10 || (digits.startsWith('91') && digits.length === 12);
  };

  const sendOTP = useCallback(async () => {
    if (!isValidPhone()) {
      setError('Please enter a valid 10-digit Indian phone number');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const digits = phone.replace(/\D/g, '');
      const fullPhone = digits.startsWith('91') ? `+${digits}` : `+91${digits}`;

      const { error } = await supabase.auth.signInWithOtp({
        phone: fullPhone,
        options: {
          data: { full_name: profile?.full_name ?? '', role: profile?.role ?? 'owner' },
        },
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setStep('otp');
      setResendTimer(60);
      setResendDisabled(true);
      setTimeout(() => setResendDisabled(false), 60000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [phone, profile]);

  const verifyOTP = useCallback(async () => {
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const digits = phone.replace(/\D/g, '');
      const fullPhone = digits.startsWith('91') ? `+${digits}` : `+91${digits}`;

      const { error } = await supabase.auth.verifyOtp({
        phone: fullPhone,
        token: otp,
        type: 'sms',
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      setStep('verified');
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, [phone, otp]);

  const resendOTP = async () => {
    if (resendDisabled) return;
    await sendOTP();
  };

  if (step === 'verified') {
    return (
      <div className={className}>
        <div className="clay-surface p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Phone Verified</h3>
          <p className="text-sm text-muted-foreground">Your phone number has been verified successfully.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {step === 'phone' ? (
        <div className="clay-surface p-6">
          <div className="flex items-center gap-3 mb-4">
            <Phone size={20} className="text-primary" />
            <h3 className="text-lg font-bold text-foreground">Verify your phone</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Enter your phone number to receive a verification code via SMS.
          </p>
          <PhoneInput
            value={phone}
            onChange={setPhone}
            disabled={loading}
            className="w-full"
          />
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={sendOTP}
              disabled={loading || !isValidPhone()}
              className="btn-primary disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Send size={16} className="mr-2" />}Send OTP
            </button>
          </div>
          {error && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}
        </div>
      ) : (
        <div className="clay-surface p-6">
          <div className="flex items-center gap-3 mb-4">
            <Clock size={20} className="text-primary" />
            <h3 className="text-lg font-bold text-foreground">Enter verification code</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            We sent a 6-digit code to <span className="font-medium text-foreground">{phone}</span>
          </p>
          <OTPInput value={otp} onChange={setOtp} disabled={loading} />
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={verifyOTP}
              disabled={loading || otp.length !== 6}
              className="btn-primary disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? <Loader2 size={16} className="mr-2 animate-spin" /> : 'Verify OTP'}
            </button>
            {!resendDisabled && (
              <button
                onClick={resendOTP}
                className="text-sm text-primary hover:text-primary/80 font-medium"
              >
                Resend code
              </button>
            )}
            {resendDisabled && (
              <span className="text-sm text-muted-foreground">
                Resend in {resendTimer}s
              </span>
            )}
          </div>
          {error && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}