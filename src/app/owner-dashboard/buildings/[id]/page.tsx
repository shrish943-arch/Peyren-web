'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';

type Flat = { id: string; flat_number: string; rent_amount: number; floor: number; tenant?: { full_name: string; phone: string; since: string }; due: number; reading?: { value: number; date: string } };

const inr = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;
const day = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
const initials = (n: string) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export default function BuildingPage() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const [building, setBuilding] = useState<any>(null);
  const [floors, setFloors] = useState<any[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Flat | null>(null);
  const [from, setFrom] = useState({ x: 0, y: 0 });
  const [closing, setClosing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [count, setCount] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!profile) return;
    const db = getSupabase() as any;
    const check = <T,>(r: { data: T; error: any }) => { if (r.error) throw r.error; return r.data; };
    try {
      const b = check<any>(await db.from('buildings').select('*, floors(id,floor_number,flats(id,flat_number,rent_amount))').eq('id', id).eq('owner_id', profile.id).maybeSingle());
      if (!b) { setBuilding(null); return; }
      const raw = (b.floors ?? []).flatMap((fl: any) => fl.flats.map((f: any) => ({ ...f, floor: fl.floor_number })));
      const ids = raw.map((f: any) => f.id);
      let stays: any[] = [], bills: any[] = [], reads: any[] = [], people: any[] = [];
      if (ids.length) {
        [stays, bills, reads] = await Promise.all([
          db.from('tenancies').select('flat_id,tenant_id,move_in_date').in('flat_id', ids).eq('status', 'active').then(check),
          db.from('bills').select('flat_id,total_amount').in('flat_id', ids).eq('status', 'pending').then(check),
          db.from('electricity_meters').select('flat_id,reading_value,submitted_at').in('flat_id', ids).order('submitted_at', { ascending: false }).then(check),
        ]) as any;
        if (stays.length) people = check<any[]>(await db.from('tenants').select('id,full_name,phone').in('id', stays.map((s) => s.tenant_id)));
      }
      setBuilding(b);
      const c = await db.from('buildings').select('id', { count: 'exact', head: true }).eq('owner_id', profile.id);
      setCount(c.count ?? 1);
      setFloors([...(b.floors ?? [])].sort((x, y) => x.floor_number - y.floor_number));
      setFlats(raw.map((f: any) => {
        const s = stays.find((x) => x.flat_id === f.id);
        const p = s && people.find((x) => x.id === s.tenant_id);
        const r = reads.find((x) => x.flat_id === f.id);
        return { ...f, tenant: s && { full_name: p?.full_name ?? 'Tenant', phone: p?.phone ?? '', since: s.move_in_date }, due: bills.filter((x) => x.flat_id === f.id).reduce((t, x) => t + Number(x.total_amount), 0), reading: r && { value: r.reading_value, date: r.submitted_at } };
      }).sort((x: Flat, y: Flat) => x.flat_number.localeCompare(y.flat_number, undefined, { numeric: true })));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id, profile]);

  useEffect(() => { load(); }, [load]);

  // The window grows out of the clicked card and shrinks back into it.
  const openFlat = (f: Flat, card: HTMLElement) => {
    const r = card.getBoundingClientRect();
    setFrom({ x: r.left + r.width / 2 - window.innerWidth / 2, y: r.top + r.height / 2 - window.innerHeight / 2 });
    setClosing(false);
    setOpen(f);
  };
  const close = () => {
    setClosing(true);
    setTimeout(() => setOpen(null), 320);
  };

  const addFlat = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const n = Number(f.get('floor')), number = String(f.get('flat')).trim();
    if (flats.some((x) => x.flat_number === number)) return setError(`Flat ${number} already exists.`);
    const db = getSupabase() as any;
    let floorId = floors.find((x) => x.floor_number === n)?.id;
    if (!floorId) {
      const r = await db.from('floors').insert({ building_id: id, floor_number: n }).select('id').single();
      if (r.error) return setError(r.error.message);
      floorId = r.data.id;
    }
    const { error } = await db.from('flats').insert({ floor_id: floorId, flat_number: number, rent_amount: Number(f.get('rent')), status: 'vacant' });
    if (error) return setError(error.message);
    setError(''); setAdding(false); load();
  };

  const occupied = flats.filter((f) => f.tenant).length;
  const show = (f: Flat) =>
    (filter === 'All' || (filter === 'Vacant' ? !f.tenant : filter === 'Occupied' ? !!f.tenant : f.due > 0)) &&
    `${f.flat_number} ${f.tenant?.full_name ?? ''}`.toLowerCase().includes(search.toLowerCase());

  return (
    <DashboardLayout>
      {count > 1 && <Link href="/owner-dashboard/buildings">← All buildings</Link>}
      {loading && <p className="mt-6">Loading…</p>}
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!loading && !building && !error && <p className="mt-6">Building not found.</p>}
      {building && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
            <div>
              <h1>{building.name}</h1>
              <p>{building.address_line1}, {building.city} · ₹{building.rate_per_unit} per unit</p>
            </div>
            <div className="flex gap-3">
              <button className="btn alt" onClick={() => { navigator.clipboard?.writeText(building.building_code); setCopied(true); }}>{copied ? 'Copied ✓' : `Join code ${building.building_code} · Copy`}</button>
              <Link className="btn alt" href="/owner-dashboard/buildings?add=1">+ Add building</Link>
              <button className="btn" onClick={() => setAdding(!adding)}>+ Add flat</button>
            </div>
          </div>

          {adding && (
            <form onSubmit={addFlat} className="clay mt-6 flex flex-wrap items-end gap-4">
              {[['floor', 'Floor number', 'number'], ['flat', 'Flat number', 'text'], ['rent', 'Monthly rent (₹)', 'number']].map(([n, l, t]) => (
                <label key={n} className="font-semibold">{l}<input name={n} type={t} min={0} required className="block border rounded-lg px-3 py-2 mt-1 bg-card" /></label>
              ))}
              <button className="btn">Save flat</button>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-6">
            {[['All', flats.length], ['Occupied', occupied], ['Vacant', flats.length - occupied], ['Dues', flats.filter((f) => f.due > 0).length]].map(([k, n]) => (
              <button key={k} className={`clay-chip ${filter === k ? 'on' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(String(k))}>{k} · {n}</button>
            ))}
            <input aria-label="Search flat or tenant" placeholder="Search flat or tenant" value={search} onChange={(e) => setSearch(e.target.value)} className="clay-chip ml-auto" />
          </div>

          <div className="floor-scroll">
          {floors.map((fl) => {
            const all = flats.filter((f) => f.floor === fl.floor_number);
            const shown = all.filter(show);
            if (!shown.length) return null;
            return (
              <div key={fl.id} className="mt-8">
                <h3>Floor {fl.floor_number} <span className="font-normal text-sm">· {all.filter((f) => f.tenant).length} of {all.length} occupied</span></h3>
                <div className="clay-grid">
                  {shown.map((f, i) => (
                    <button key={f.id} className={`clay ${f.tenant ? (f.due ? 'due' : 'full') : 'empty'}`} style={{ animationDelay: `${i * 60}ms` }} onClick={(e) => openFlat(f, e.currentTarget)}>
                      <span className="flex justify-between items-center"><b className="text-xl">{f.flat_number}</b><span className="clay-tag">{f.tenant ? (f.due ? 'Due' : 'Occupied') : 'Vacant'}</span></span>
                      <span className="flex items-center gap-3 mt-4">
                        <span className="clay-face">{f.tenant ? initials(f.tenant.full_name) : '+'}</span>
                        <span><b className="block">{f.tenant?.full_name ?? 'Ready to rent'}</b><small>{f.tenant ? `Since ${day(f.tenant.since)}` : 'Share the join code'}</small></span>
                      </span>
                      <span className="flex justify-between mt-4"><span>{inr(f.rent_amount)}/month</span><b>{f.due ? `${inr(f.due)} due` : f.tenant ? 'No dues' : ''}</b></span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {!flats.length && <p className="clay mt-6">No flats yet. Add your first flat.</p>}
          {flats.length > 0 && !flats.some(show) && <p className="mt-6">No flats match.</p>}
          </div>
        </>
      )}

      {open && (
        <div className={`clay-back ${closing ? 'closing' : ''}`} onClick={close} onKeyDown={(e) => e.key === 'Escape' && close()}>
          <div className="clay clay-win" role="dialog" aria-modal="true" aria-label={`Flat ${open.flat_number}`} style={{ '--x': `${from.x}px`, '--y': `${from.y}px` } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1>Flat {open.flat_number}</h1>
                <p>Floor {open.floor} · {building?.name}</p>
              </div>
              <button className="clay-chip" autoFocus onClick={close} aria-label="Close">✕</button>
            </div>
            <div className="flex items-center gap-3 mt-5">
              <span className="clay-face">{open.tenant ? initials(open.tenant.full_name) : '+'}</span>
              <span>
                <b className="block">{open.tenant?.full_name ?? 'Vacant'}</b>
                <small>{open.tenant ? `Moved in ${day(open.tenant.since)}` : `Share join code ${building?.building_code}`}</small>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-5">
              {[['Monthly rent', inr(open.rent_amount)], ['Pending bills', inr(open.due)], ['Last meter reading', open.reading ? String(open.reading.value) : '–'], ['Reading date', day(open.reading?.date)]].map(([k, v]) => (
                <div key={k} className="clay-tile"><small>{k}</small><b className="block text-xl">{v}</b></div>
              ))}
            </div>
            {open.tenant?.phone && <a className="btn mt-5" href={`tel:${open.tenant.phone}`}>Call {open.tenant.phone}</a>}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
