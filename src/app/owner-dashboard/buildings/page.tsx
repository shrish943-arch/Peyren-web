'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();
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
    else if (data?.length === 1 && !window.location.search.includes('add')) router.replace(`/owner-dashboard/buildings/${data[0].id}`);
    else {
      setList(data ?? []);
      if (window.location.search.includes('add')) setAdding('building');
    }
  }, [profile, router]);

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

      <div className="clay-grid mt-6">
        {list?.map((b) => {
          const flats = b.floors.flatMap((x) => x.flats);
          const full = flats.filter((x) => x.status === 'occupied').length;
          return (
            <Link key={b.id} href={`/owner-dashboard/buildings/${b.id}`} className="clay">
              <h3>{b.name}</h3>
              <p>{b.address_line1}, {b.city}</p>
              <p className="mt-3"><b>{flats.length}</b> flats · <b>{full}</b> occupied · <b>{flats.length - full}</b> vacant</p>
              <p className="mt-3 font-semibold">Open →</p>
            </Link>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
