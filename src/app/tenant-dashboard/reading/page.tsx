'use client';
import React, { useCallback, useEffect, useState } from 'react';
import TenantLayout from '../components/TenantLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, thisMonth, monthName } from '@/lib/owner-data';
import { myHome } from '@/lib/tenant-data';

const field = 'block w-full border rounded-lg px-3 py-2 mt-1 bg-card';

export default function ReadingPage() {
  const { profile } = useAuth();
  const [data, setData] = useState<any>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const month = thisMonth();

  const load = useCallback(async () => {
    if (!profile) return;
    const db = getSupabase() as any;
    try {
      const { active } = await myHome(profile.id);
      if (!active) return setData({ active: null });
      const reads = check(await db.from('electricity_meters').select('*').eq('tenancy_id', active.id).order('submitted_at', { ascending: false }));
      const window = await db.rpc('get_reading_window_status_for_tenancy', { p_tenancy_id: active.id, p_month: month });
      setData({ active, reads, window: window.data?.message ?? '' });
    } catch (e: any) {
      setError(e.message);
    }
  }, [profile, month]);

  useEffect(() => { load(); }, [load]);

  const first = data?.active && !data.reads.some((r: any) => r.reading_type === 'initial');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get('photo') as File;
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/jpeg' ? 'jpg' : '';
    if (!ext || !file.size || file.size > 10 * 1024 * 1024) return setError('Take a JPG or PNG photo under 10 MB.');
    const db = getSupabase() as any;
    setBusy(true);
    setError('');
    setNote('');
    // Same folder and file naming as the mobile app.
    const path = `readings/${data.active.flat_id}/${first ? 'initial-' : ''}${Date.now()}.${ext}`;
    try {
      const up = await db.storage.from('meter-readings').upload(path, file, { contentType: file.type });
      if (up.error) throw up.error;
      const args = { p_tenancy_id: data.active.id, p_reading_value: Number(f.get('value')), p_photo_path: path };
      const r = first ? await db.rpc('submit_initial_reading_for_tenancy', args) : await db.rpc('submit_monthly_reading_for_tenancy', { ...args, p_month: month });
      if (r.error || r.data?.success === false) {
        await db.storage.from('meter-readings').remove([path]);
        throw new Error(r.error?.message ?? r.data.error ?? 'Could not submit.');
      }
      form.reset();
      setPreview('');
      setNote('Reading sent ✓');
      await load();
    } catch (err: any) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <TenantLayout>
      <h1>Send reading</h1>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {note && <p className="clay full mt-4">{note}</p>}
      {!data && !error && <p className="mt-6">Loading…</p>}
      {data && !data.active && <p className="clay mt-6">Join a flat first, from Overview.</p>}
      {data?.active && (
        <>
          <form onSubmit={submit} className="clay mt-6" style={{ maxWidth: 560 }}>
            <h3>{first ? 'Your move-in reading' : `Reading for ${monthName(month)}`}</h3>
            <p>{data.active.label}{!first && data.window ? ` · ${data.window}` : ''}</p>
            <label className="block mt-3 font-semibold">Number on the meter<input name="value" type="number" step="any" min={0} required className={field} /></label>
            <label className="block mt-3 font-semibold">Photo of the meter<input name="photo" type="file" accept="image/jpeg,image/png" capture="environment" required className={field} onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')} /></label>
            {preview && <img src={preview} alt="Your meter photo" className="mt-3 max-h-56 rounded-2xl" />}
            <button className="btn mt-4" disabled={busy}>{busy ? 'Sending…' : 'Send reading'}</button>
          </form>
          <h3 className="mt-10">Sent before</h3>
          <div className="clay-grid">
            {data.reads.map((r: any) => (
              <div key={r.id} className="clay"><b className="block text-2xl">{r.reading_value}</b><small>{monthName(r.reading_month)} · {r.reading_status}</small></div>
            ))}
          </div>
        </>
      )}
    </TenantLayout>
  );
}
