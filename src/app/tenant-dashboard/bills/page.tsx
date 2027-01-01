'use client';
import React, { useEffect, useState } from 'react';
import TenantLayout from '../components/TenantLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, inr, monthName } from '@/lib/owner-data';
import { myHome } from '@/lib/tenant-data';

export default function TenantBills() {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { stays } = await myHome(profile.id);
      const bills = stays.length ? check(await (getSupabase() as any).from('bills').select('*').in('tenancy_id', stays.map((s: any) => s.id)).order('month', { ascending: false })) : [];
      setData({ stays, bills });
    })().catch((e) => setError(e.message));
  }, [profile]);

  return (
    <TenantLayout>
      <h1>Bill history</h1>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6">Loading…</p>}
      {data && !data.bills.length && <p className="clay mt-6">No bills yet.</p>}
      <div className="clay-grid mt-6">
        {data?.bills.map((b: any) => (
          <div key={b.id} className={`clay ${b.status === 'paid' ? 'full' : 'due'}`}>
            <p className="flex justify-between"><b>{monthName(b.month)}</b><span className="clay-tag">{b.status}</span></p>
            <p className="text-3xl font-bold mt-2">{inr(b.total_amount)}</p>
            <p>Rent {inr(b.rent_amount)} · Power {inr(b.electricity_charge)}</p>
            <small>{data.stays.find((s: any) => s.id === b.tenancy_id)?.label}</small>
          </div>
        ))}
      </div>
    </TenantLayout>
  );
}
