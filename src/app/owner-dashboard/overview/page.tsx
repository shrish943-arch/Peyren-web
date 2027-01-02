'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Bars from '@/app/components/Bars';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, ownerFlats, inr, thisMonth, monthName } from '@/lib/owner-data';

export default function OverviewPage() {
  const { profile } = useAuth();
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  const month = thisMonth();

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const db = getSupabase() as any;
      const flats = await ownerFlats(profile.id);
      const ids = flats.map((f: any) => f.id);
      const buildings = check(await db.from('buildings').select('id,name,city,floors(flats(id,status))').eq('owner_id', profile.id));
      const bills = ids.length ? check(await db.from('bills').select('flat_id,month,status,total_amount').in('flat_id', ids)) : [];
      const requests = buildings.length ? check(await db.from('join_requests').select('id,full_name,govt_id_url').in('building_id', buildings.map((b: any) => b.id)).eq('status', 'pending')) : [];
      const reads = ids.length ? check(await db.from('electricity_meters').select('flat_id').in('flat_id', ids).gte('reading_month', `${month}-01`).neq('reading_status', 'missed')) : [];
      setD({ readIds: reads.map((r: any) => r.flat_id), flats, buildings, bills, requests: requests.filter((r: any) => !r.govt_id_url?.startsWith('move-out:')) });
    })().catch((e) => setError(e.message));
  }, [profile]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const sum = (a: any[]) => a.reduce((s, b) => s + Number(b.total_amount), 0);
  const occupied = d?.flats.filter((f: any) => f.occupied).length ?? 0;
  const pending = d?.bills.filter((b: any) => b.status !== 'paid') ?? [];
  const now = d?.bills.filter((b: any) => b.month.slice(0, 7) === month) ?? [];
  const pct = sum(now) ? Math.round((sum(now.filter((b: any) => b.status === 'paid')) / sum(now)) * 100) : 0;

  return (
    <>
      <div className="hello">
        <div>
          <small>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
          <h1>{greet}, {profile?.full_name?.split(' ')[0]}.</h1>
          <p>{!d ? 'Loading your properties…' : d.requests.length ? `${d.requests.length} tenant request(s) need your answer.` : pending.length ? `${pending.length} bill(s) are waiting for payment.` : 'Everything is up to date.'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="btn" href="/owner-dashboard/tenants">Tenant requests</Link>
          <Link className="btn alt" href="/owner-dashboard/bills">Bills &amp; rent</Link>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {d && (
        <>
          <div className="bento">
            <div className="clay b-big">
              <h3>Rent and power, last 6 months</h3>
              <p className="b-key"><i style={{ background: '#36baba' }} />Collected <i style={{ background: '#e06b39' }} />Pending</p>
              <Bars
                colors={['#36baba', '#e06b39']}
                format={inr}
                data={Array.from(new Set<string>(d.bills.map((b: any) => b.month.slice(0, 7)))).sort().slice(-6).map((m) => {
                  const a = d.bills.filter((b: any) => b.month.slice(0, 7) === m);
                  return { label: monthName(m).split(' ')[0], values: [sum(a.filter((b: any) => b.status === 'paid')), sum(a.filter((b: any) => b.status !== 'paid'))] };
                })}
              />
            </div>
            <div className="clay text-center">
              <h3>{monthName(month)}</h3>
              <div className="ring" style={{ '--p': `${pct}%` } as React.CSSProperties}><span><b className="text-2xl">{sum(now) ? `${pct}%` : '–'}</b><small>{sum(now) ? 'collected' : 'no bills yet'}</small></span></div>
            </div>
            <div className="clay">
              <h3>Flat map</h3>
              <div className="b-map">
                {d.flats.map((f: any) => {
                  const state = !f.occupied ? 'vacant' : pending.some((b: any) => b.flat_id === f.id) ? 'due' : 'ok';
                  return <span key={f.id} className={state} title={`Flat ${f.flat_number}: ${state === 'ok' ? 'no dues' : state}`}>{f.flat_number}</span>;
                })}
              </div>
              <p className="b-key"><i style={{ background: '#bfe3d2' }} />Paid up <i style={{ background: '#f6bd98' }} />Due <i style={{ background: '#f1e1d1' }} />Vacant</p>
              <small>{occupied} of {d.flats.length} occupied</small>
            </div>
            <Link href="/owner-dashboard/bills" className="clay due"><small>Pending amount</small><b className="block text-3xl">{inr(sum(pending))}</b><small>{pending.length} bill(s)</small></Link>
            <Link href="/owner-dashboard/tenants" className="clay"><small>Join requests</small><b className="block text-3xl">{d.requests.length}</b><small>Waiting for approval</small></Link>
            <Link href="/owner-dashboard/readings" className="clay full b-strip"><small>Readings awaited</small><b className="block text-3xl">{d.flats.filter((f: any) => f.occupied && !d.readIds.includes(f.id)).length}</b><small>{monthName(month)}</small></Link>
            <div className="clay b-wide">
              <h3>Your buildings</h3>
              {!d.buildings.length && <p className="mt-3">No buildings yet. <Link href="/owner-dashboard/buildings?add=1" className="underline">Add your first one</Link>.</p>}
              {d.buildings.map((b: any) => {
                const flats = b.floors.flatMap((x: any) => x.flats);
                const full = d.flats.filter((f: any) => f.occupied && flats.some((x: any) => x.id === f.id)).length;
                return (
                  <Link key={b.id} href={`/owner-dashboard/buildings/${b.id}`} className="over-row">
                    <span><b className="block">{b.name}</b><small>{b.city}</small></span>
                    <span className="bar"><i style={{ width: `${flats.length ? (full / flats.length) * 100 : 0}%` }} /></span>
                    <small>{full}/{flats.length} flats →</small>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
