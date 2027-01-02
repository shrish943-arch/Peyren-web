'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, inr } from '@/lib/owner-data';
import { myHome } from '@/lib/tenant-data';

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' };
const field = 'block w-full border rounded-lg px-3 py-2 mt-1 bg-card';
const day = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'now');

export default function TenantOverview() {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [building, setBuilding] = useState<any>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!profile) return;
    const db = getSupabase() as any;
    try {
      const home = await myHome(profile.id);
      const requests = check(await db.from('join_requests').select('status,govt_id_url,created_at').eq('tenant_auth_id', profile.id).order('created_at', { ascending: false }));
      let due = 0, reading = null;
      if (home.active) {
        due = check(await db.from('bills').select('total_amount').eq('tenancy_id', home.active.id).eq('status', 'pending')).reduce((s: number, b: any) => s + Number(b.total_amount), 0);
        reading = check(await db.from('electricity_meters').select('reading_value').eq('tenancy_id', home.active.id).order('submitted_at', { ascending: false }).limit(1))[0];
      }
      setData({ ...home, due, reading, request: requests.find((r: any) => !r.govt_id_url?.startsWith('move-out:')) });
    } catch (e: any) {
      setError(e.message);
    }
  }, [profile]);

  useEffect(() => { load(); }, [load]);

  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBuilding(null);
    const { data, error } = await (getSupabase() as any).rpc('search_building_by_code', { p_building_code: code.trim().toUpperCase() });
    if (error) setError(error.message);
    else if (!data?.length) setError('No building has that code.');
    else setBuilding(data[0]);
  };

  const join = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const file = f.get('id') as File;
    if (!TYPES[file.type] || !file.size || file.size > 5 * 1024 * 1024) return setError('Choose a JPG, PNG or PDF ID under 5 MB.');
    const db = getSupabase() as any;
    setBusy(true);
    setError('');
    const path = `${profile!.id}/${Date.now()}.${TYPES[file.type]}`;
    try {
      const up = await db.storage.from('govt-ids').upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const { error } = await db.from('join_requests').insert({
        tenant_auth_id: profile!.id, building_id: building.id, full_name: String(f.get('name')).trim(), email: profile!.email,
        phone: String(f.get('phone')).trim(), profession: String(f.get('profession')).trim(), govt_id_url: path, status: 'pending',
      });
      if (error) { await db.storage.from('govt-ids').remove([path]); throw error; }
      await load();
    } catch (err: any) {
      setError(err.message);
    }
    setBusy(false);
  };

  const a = data?.active;
  return (
    <>
      <div className="hello">
        <div>
          <small>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
          <h1>Hello, {profile?.full_name?.split(' ')[0]}.</h1>
          <p>{!data ? 'Loading your home…' : !data.active ? 'Let’s get you into your flat.' : data.due ? `${inr(data.due)} is waiting to be paid.` : 'No pending bills.'}</p>
        </div>
        {data?.active && (
          <div className="flex flex-wrap gap-3">
            <Link className="btn" href="/tenant-dashboard/reading">Send reading</Link>
            <Link className="btn alt" href="/tenant-dashboard/chat">Chat with owner</Link>
          </div>
        )}
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

      {a && (
        <>
          <h3 className="mt-8">{a.label}</h3>
          <div className="clay-grid mt-6">
            <div className="clay"><small>Monthly rent</small><b className="block text-3xl">{inr(a.flat?.rent_amount)}</b></div>
            <Link href="/tenant-dashboard/bills" className={`clay ${data.due ? 'due' : 'full'}`}><small>Pending bills</small><b className="block text-3xl">{inr(data.due)}</b></Link>
            <Link href="/tenant-dashboard/reading" className="clay"><small>Latest meter reading</small><b className="block text-3xl">{data.reading?.reading_value ?? '–'}</b></Link>
            <div className="clay"><small>Electricity rate</small><b className="block text-3xl">{inr(a.building?.rate_per_unit)}<small> /unit</small></b></div>
          </div>
        </>
      )}

      {data && !a && data.request?.status === 'pending' && <p className="clay due mt-6"><b>Request sent.</b> Waiting for your owner to approve it.</p>}

      {data && !a && data.request?.status !== 'pending' && (
        <div className="clay mt-6" style={{ maxWidth: 560 }}>
          <h3>Join your building</h3>
          {data.request?.status === 'rejected' && <p>Your last request was not approved. You can send another.</p>}
          <form onSubmit={find} className="flex gap-3 mt-3">
            <input aria-label="Building code" placeholder="Building code, e.g. BLD1234" value={code} onChange={(e) => { setCode(e.target.value); setBuilding(null); }} required className={field} />
            <button className="btn">Find</button>
          </form>
          {building && (
            <form onSubmit={join} className="mt-4">
              <p className="clay-tile"><b>{building.name}</b> · {building.city}</p>
              <label className="block mt-3 font-semibold">Full name<input name="name" defaultValue={profile?.full_name} required className={field} /></label>
              <label className="block mt-3 font-semibold">Phone<input name="phone" type="tel" pattern="[0-9+ ]{10,15}" required className={field} /></label>
              <label className="block mt-3 font-semibold">Profession<input name="profession" required className={field} /></label>
              <label className="block mt-3 font-semibold">Government ID (your owner will see it)<input name="id" type="file" accept="image/jpeg,image/png,application/pdf" required className={field} /></label>
              <button className="btn mt-4" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
            </form>
          )}
        </div>
      )}

      {!!data?.stays.length && (
        <>
          <h3 className="mt-10">My stays</h3>
          <div className="clay-grid">
            {data.stays.map((s: any) => (
              <div key={s.id} className={`clay ${s.status === 'active' ? 'full' : ''}`}>
                <b className="block">{s.label}</b><small>{day(s.move_in_date)} to {day(s.move_out_date)}</small>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
