'use client';
import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';

const check = (r: { data: any; error: any }) => { if (r.error) throw r.error; return r.data ?? []; };
const day = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const initials = (n: string) => (n || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const today = () => new Date().toLocaleDateString('en-CA');
const field = 'block w-full border rounded-lg px-3 py-2 mt-1 bg-card';

export default function TenantsPage() {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [pick, setPick] = useState<any>(null);
  const [rejecting, setRejecting] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!profile) return;
    const db = getSupabase() as any;
    try {
      const buildings = check(await db.from('buildings').select('id,name,floors(flats(id,flat_number,rent_amount,status))').eq('owner_id', profile.id));
      const flats = buildings.flatMap((b: any) => b.floors.flatMap((f: any) => f.flats.map((x: any) => ({ ...x, building_id: b.id, building: b.name }))));
      const ids = buildings.map((b: any) => b.id);
      const requests = ids.length ? check(await db.from('join_requests').select('*').in('building_id', ids).eq('status', 'pending').order('created_at', { ascending: false })) : [];
      const stays = check(await db.from('tenancies').select('id,tenant_id,flat_id,move_in_date').eq('owner_id', profile.id).eq('status', 'active'));
      const people = stays.length ? check(await db.from('tenants').select('id,full_name,phone,profession').in('id', stays.map((s: any) => s.tenant_id))) : [];
      setData({ flats, requests, stays, people });
    } catch (e: any) {
      setError(e.message);
    }
  }, [profile]);

  useEffect(() => { load(); }, [load]);

  const run = async (work: (db: any) => PromiseLike<{ error: any }>) => {
    setBusy(true);
    setError('');
    const { error } = await work(getSupabase());
    if (error) setError(error.message);
    else { setPick(null); setRejecting(''); }
    await load();
    setBusy(false);
  };

  const approve = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run((db) => db.rpc('owner_approve_join_request', { p_join_request_id: pick.id, p_flat_id: pick.flat, p_move_in_date: f.get('date'), p_rent_amount: Number(f.get('rent')) }));
  };

  const viewId = async (path: string) => {
    const tab = window.open('', '_blank');
    const { data, error } = await (getSupabase() as any).storage.from('govt-ids').createSignedUrl(path, 60);
    if (error || !tab) { tab?.close(); setError(error?.message ?? 'Allow pop-ups to view the ID.'); }
    else tab.location.href = data.signedUrl;
  };

  const joins = data?.requests.filter((r: any) => !r.govt_id_url?.startsWith('move-out:')) ?? [];
  const moveOuts = (data?.requests.length ?? 0) - joins.length;
  const vacant = data?.flats.filter((f: any) => f.status === 'vacant' && f.building_id === pick?.building_id) ?? [];
  const chosen = vacant.find((f: any) => f.id === pick?.flat);

  return (
    <DashboardLayout>
      <h1>Tenants</h1>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6">Loading…</p>}
      {data && (
        <>
          <h3 className="mt-8">Join requests · {joins.length}</h3>
          {!joins.length && <p className="clay mt-4">No pending requests. Share your building’s join code with a new tenant.</p>}
          {moveOuts > 0 && <p className="mt-3"><b>{moveOuts}</b> move-out request(s) are waiting. Handle these in the mobile app.</p>}
          <div className="clay-grid">
            {joins.map((r: any) => (
              <div key={r.id} className="clay due">
                <div className="flex items-center gap-3">
                  <span className="clay-face">{initials(r.full_name)}</span>
                  <span><b className="block">{r.full_name}</b><small>{r.profession} · {day(r.created_at)}</small></span>
                </div>
                <p className="mt-3 break-all">{r.phone}<br />{r.email}</p>
                <p className="mt-2 font-semibold">{data.flats.find((f: any) => f.building_id === r.building_id)?.building ?? ''}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button className="clay-chip on" disabled={busy} onClick={() => setPick({ ...r, flat: '' })}>Approve</button>
                  <button className="clay-chip" disabled={busy} onClick={() => (rejecting === r.id ? run((db) => db.from('join_requests').update({ status: 'rejected' }).eq('id', r.id)) : setRejecting(r.id))}>{rejecting === r.id ? 'Tap again to reject' : 'Reject'}</button>
                  <button className="clay-chip" onClick={() => viewId(r.govt_id_url)}>View ID</button>
                </div>
              </div>
            ))}
          </div>

          <h3 className="mt-10">Living now · {data.stays.length}</h3>
          {!data.stays.length && <p className="clay mt-4">No tenants yet.</p>}
          <div className="clay-grid">
            {data.stays.map((s: any) => {
              const p = data.people.find((x: any) => x.id === s.tenant_id);
              const f = data.flats.find((x: any) => x.id === s.flat_id);
              return (
                <div key={s.id} className="clay full">
                  <div className="flex items-center gap-3">
                    <span className="clay-face">{initials(p?.full_name)}</span>
                    <span><b className="block">{p?.full_name ?? 'Tenant'}</b><small>{p?.profession}</small></span>
                  </div>
                  <p className="mt-3">Flat <b>{f?.flat_number}</b> · {f?.building}<br />Since {day(s.move_in_date)}</p>
                  {p?.phone && <a className="clay-chip inline-block mt-4" href={`tel:${p.phone}`}>Call {p.phone}</a>}
                </div>
              );
            })}
          </div>
        </>
      )}

      {pick && (
        <div className="clay-back" onClick={() => setPick(null)} onKeyDown={(e) => e.key === 'Escape' && setPick(null)}>
          <form className="clay clay-win" style={{ '--x': '0px', '--y': '0px' } as React.CSSProperties} role="dialog" aria-modal="true" aria-label="Approve request" onSubmit={approve} onClick={(e) => e.stopPropagation()}>
            <h3>Approve {pick.full_name}</h3>
            {!vacant.length && <p>No vacant flat in this building. Add a flat first.</p>}
            <label className="block mt-4 font-semibold">Flat
              <select autoFocus required className={field} value={pick.flat} onChange={(e) => setPick({ ...pick, flat: e.target.value })}>
                <option value="">Choose a vacant flat</option>
                {vacant.map((f: any) => <option key={f.id} value={f.id}>Flat {f.flat_number}</option>)}
              </select>
            </label>
            <label className="block mt-4 font-semibold">Move-in date<input className={field} type="date" name="date" defaultValue={today()} required /></label>
            <label className="block mt-4 font-semibold">Monthly rent (₹)<input key={pick.flat} className={field} type="number" name="rent" min={1} defaultValue={chosen?.rent_amount || ''} required /></label>
            {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button className="btn" disabled={busy || !pick.flat}>{busy ? 'Approving…' : 'Approve tenant'}</button>
              <button type="button" className="btn alt" onClick={() => setPick(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
