'use client';
import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, ownerFlats, inr, monthName } from '@/lib/owner-data';

const total = (a: any[]) => a.reduce((s, b) => s + Number(b.total_amount), 0);

export default function BillsPage() {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [month, setMonth] = useState('All');
  const [status, setStatus] = useState('All');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!profile) return;
    try {
      const flats = await ownerFlats(profile.id);
      const bills = flats.length ? check(await (getSupabase() as any).from('bills').select('*').in('flat_id', flats.map((f: any) => f.id)).order('month', { ascending: false })) : [];
      setData({ flats, bills });
    } catch (e: any) {
      setError(e.message);
    }
  }, [profile]);

  useEffect(() => { load(); }, [load]);

  // Marking paid cannot be undone, so it needs a second tap.
  const markPaid = async (id: string) => {
    if (confirm !== id) return setConfirm(id);
    setBusy(true);
    const { data: r, error } = await (getSupabase() as any).rpc('mark_bill_paid_immutable', { p_bill_id: id, p_method: 'manual', p_razorpay_payment_id: null });
    setError(error?.message ?? (r?.success === false ? r.error : ''));
    setConfirm('');
    await load();
    setBusy(false);
  };

  const months: string[] = data ? Array.from(new Set<string>(data.bills.map((b: any) => b.month.slice(0, 7)))).sort().reverse() : [];
  const inMonth = data?.bills.filter((b: any) => month === 'All' || b.month.slice(0, 7) === month) ?? [];
  const paid = inMonth.filter((b: any) => b.status === 'paid');
  const pending = inMonth.filter((b: any) => b.status !== 'paid');
  const shown = status === 'Paid' ? paid : status === 'Pending' ? pending : inMonth;
  const chart = months.slice(0, 6).reverse().map((m) => ({ m, v: total(data.bills.filter((b: any) => b.month.slice(0, 7) === m && b.status === 'paid')) }));
  const top = Math.max(1, ...chart.map((c) => c.v));

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Bills &amp; rent</h1>
        <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="clay-chip">
          <option value="All">All months</option>
          {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6">Loading…</p>}
      {data && (
        <>
          <div className="clay-grid mt-6">
            <div className="clay full"><small>Collected</small><b className="block text-3xl">{inr(total(paid))}</b></div>
            <div className="clay due"><small>Pending</small><b className="block text-3xl">{inr(total(pending))}</b></div>
            {chart.length > 0 && (
              <div className="clay" style={{ gridColumn: '1 / -1' }}>
                <small>Collected by month</small>
                <div className="flex items-end gap-3 h-28 mt-2">
                  {chart.map((c) => (
                    <div key={c.m} title={`${monthName(c.m)}: ${inr(c.v)}`} className="flex-1 h-full flex flex-col justify-end items-center">
                      <div className="w-full max-w-10 rounded-t-lg" style={{ height: `${(c.v / top) * 70}%`, background: '#e06b39' }} />
                      <small>{monthName(c.m).split(' ')[0]}</small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-6">
            {['All', 'Pending', 'Paid'].map((s) => <button key={s} className={`clay-chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{s}</button>)}
          </div>
          {!shown.length && <p className="clay mt-6">No bills here yet. Bills made in the mobile app will show up.</p>}
          <div className="clay-grid mt-6">
            {shown.map((b: any) => {
              const f = data.flats.find((x: any) => x.id === b.flat_id);
              return (
                <div key={b.id} className={`clay ${b.status === 'paid' ? 'full' : 'due'}`}>
                  <p className="flex justify-between"><b>Flat {f?.flat_number}</b><span className="clay-tag">{b.status}</span></p>
                  <small>{f?.building} · {monthName(b.month)}</small>
                  <p className="text-3xl font-bold mt-2">{inr(b.total_amount)}</p>
                  <p>Rent {inr(b.rent_amount)} · Power {inr(b.electricity_charge)}</p>
                  {b.status !== 'paid' && <button disabled={busy} className="clay-chip on mt-4" onClick={() => markPaid(b.id)}>{confirm === b.id ? 'Tap again: cannot undo' : 'Mark paid'}</button>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
