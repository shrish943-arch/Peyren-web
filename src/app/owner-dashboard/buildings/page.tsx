'use client';
import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';

type Flat = { id: string; flat_number: string; rent_amount: number; status: string };
type Floor = { id: string; floor_number: number; flats: Flat[] };
type Building = { id: string; name: string; address_line1: string; city: string; rate_per_unit: number; building_code: string; floors: Floor[] };

const field = 'w-full rounded-lg border px-3 py-2 mt-1 bg-card';
const btn = 'btn';

function Input({ label, name, type = 'text' }: { label: string; name: string; type?: string }) {
  return (
    <label className="block font-semibold">
      {label}
      <input className={field} name={name} type={type} required {...(type === 'number' ? { min: 0, step: 'any' } : {})} />
    </label>
  );
}

export default function BuildingsPage() {
  const { profile } = useAuth();
  const [list, setList] = useState<Building[] | null>(null);
  const [adding, setAdding] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!profile) return;
    const { data, error } = await (getSupabase() as any)
      .from('buildings')
      .select('id,name,address_line1,city,rate_per_unit,building_code,floors(id,floor_number,flats(id,flat_number,rent_amount,status))')
      .eq('owner_id', profile.id)
      .order('created_at');
    if (error) setError(error.message);
    else setList(data ?? []);
  }, [profile]);

  useEffect(() => { load(); }, [load]);

  // Runs one save, then reloads. Database rules decide what this owner may change.
  const save = async (e: React.FormEvent<HTMLFormElement>, work: (f: Record<string, string>, db: any) => Promise<void>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    Object.keys(values).forEach((k) => (values[k] = values[k].trim()));
    setSaving(true);
    setError('');
    try {
      await work(values, getSupabase());
      setAdding('');
    } catch (err: any) {
      setError(err.message ?? 'Could not save.');
    }
    await load();
    setSaving(false);
  };

  const addBuilding = (e: React.FormEvent<HTMLFormElement>) =>
    save(e, async (f, db) => {
      const { error } = await db.from('buildings').insert({
        owner_id: profile!.id,
        name: f.name,
        address_line1: f.address,
        address_line2: null,
        city: f.city,
        state: f.state,
        postal_code: f.postal,
        country: 'India',
        rate_per_unit: Number(f.rate),
        building_code: `BLD${Math.floor(1000 + Math.random() * 9000)}`,
      });
      if (error) throw error;
    });

  const addFlat = (e: React.FormEvent<HTMLFormElement>, b: Building) =>
    save(e, async (f, db) => {
      const n = Number(f.floor);
      if (b.floors.some((x) => x.flats.some((y) => y.flat_number === f.flat))) throw new Error(`Flat ${f.flat} already exists.`);
      let floorId = b.floors.find((x) => x.floor_number === n)?.id;
      if (!floorId) {
        const { data, error } = await db.from('floors').insert({ building_id: b.id, floor_number: n }).select('id').single();
        if (error) throw error;
        floorId = data.id;
      }
      const { error } = await db.from('flats').insert({ floor_id: floorId, flat_number: f.flat, rent_amount: Number(f.rent), status: 'vacant' });
      if (error) throw error;
    });

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Buildings</h1>
        <button className={btn} onClick={() => setAdding(adding === 'building' ? '' : 'building')}>+ Add building</button>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}

      {adding === 'building' && (
        <form onSubmit={addBuilding} className="bg-card mt-6 grid gap-4 sm:grid-cols-2">
          <Input label="Building name" name="name" />
          <Input label="Address" name="address" />
          <Input label="City" name="city" />
          <Input label="State" name="state" />
          <Input label="PIN code" name="postal" />
          <Input label="Electricity rate per unit (₹)" name="rate" type="number" />
          <button className={btn} disabled={saving}>{saving ? 'Saving…' : 'Save building'}</button>
        </form>
      )}

      {!list && !error && <p className="mt-6">Loading…</p>}
      {list?.length === 0 && <p className="bg-card mt-6">No buildings yet. Add your first one.</p>}

      {list?.map((b) => (
        <section key={b.id} className="bg-card mt-6" style={{ padding: 24 }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3>{b.name}</h3>
              <p>{b.address_line1}, {b.city} · ₹{b.rate_per_unit}/unit · Tenant join code <b>{b.building_code}</b></p>
            </div>
            <button className={btn} onClick={() => setAdding(adding === b.id ? '' : b.id)}>+ Add flat</button>
          </div>
          {adding === b.id && (
            <form onSubmit={(e) => addFlat(e, b)} className="mt-4 grid gap-4 sm:grid-cols-4 items-end">
              <Input label="Floor number" name="floor" type="number" />
              <Input label="Flat number" name="flat" />
              <Input label="Monthly rent (₹)" name="rent" type="number" />
              <button className={btn} disabled={saving}>{saving ? 'Saving…' : 'Save flat'}</button>
            </form>
          )}
          {[...b.floors].sort((x, y) => x.floor_number - y.floor_number).map((fl) => (
            <div key={fl.id} className="mt-4">
              <p className="font-semibold">Floor {fl.floor_number}</p>
              {fl.flats.map((f) => (
                <div key={f.id} className="flex justify-between border-b py-2">
                  <span>Flat {f.flat_number}</span>
                  <span>₹{Number(f.rent_amount).toLocaleString('en-IN')} · {f.status}</span>
                </div>
              ))}
            </div>
          ))}
          {b.floors.length === 0 && <p className="mt-3">No flats yet.</p>}
        </section>
      ))}
    </DashboardLayout>
  );
}
