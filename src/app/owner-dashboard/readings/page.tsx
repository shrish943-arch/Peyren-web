'use client';
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check, ownerFlats, thisMonth, monthName } from '@/lib/owner-data';

export default function ReadingsPage() {
  const { profile } = useAuth();
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState<any>(null);
  const [photo, setPhoto] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile || !month) return;
    let live = true;
    setData(null);
    setError('');
    (async () => {
      const db = getSupabase() as any;
      const flats = await ownerFlats(profile.id);
      const [y, m] = month.split('-').map(Number);
      const next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
      const reads = flats.length ? check(await db.from('electricity_meters').select('*').in('flat_id', flats.map((f: any) => f.id)).gte('reading_month', `${month}-01`).lt('reading_month', next).order('submitted_at', { ascending: false })) : [];
      const paths = reads.map((r: any) => r.reading_photo_url).filter(Boolean);
      const links = paths.length ? check(await db.storage.from('meter-readings').createSignedUrls(paths, 3600)) : [];
      if (live) setData({ flats, reads, links });
    })().catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [profile, month]);

  const url = (p: string) => data.links.find((l: any) => l.path === p)?.signedUrl;
  const waiting = data?.flats.filter((f: any) => f.occupied && !data.reads.some((r: any) => r.flat_id === f.id && r.reading_status !== 'missed')) ?? [];

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>Meter readings</h1>
        <input type="month" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="clay-chip" />
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-6">Loading…</p>}
      {data && (
        <>
          {waiting.length > 0 && <p className="clay due mt-6"><b>Waiting for {waiting.length}:</b> {waiting.map((f: any) => `Flat ${f.flat_number}`).join(', ')}</p>}
          {!data.reads.length && <p className="clay mt-6">No readings for {monthName(month)}.</p>}
          <div className="clay-grid mt-6">
            {data.reads.map((r: any) => {
              const f = data.flats.find((x: any) => x.id === r.flat_id);
              const src = url(r.reading_photo_url);
              return (
                <div key={r.id} className="clay">
                  {src ? (
                    <button onClick={() => setPhoto({ src, flat: f?.flat_number })} className="block w-full"><img src={src} alt={`Meter photo, flat ${f?.flat_number}`} className="w-full h-32 object-cover rounded-2xl" /></button>
                  ) : (
                    <div className="clay-tile h-32 grid place-items-center">No photo</div>
                  )}
                  <p className="mt-3 flex justify-between"><b>Flat {f?.flat_number}</b><span className="clay-tag">{r.reading_status}</span></p>
                  <p className="text-2xl font-bold">{r.reading_value} <small>on meter</small></p>
                  <small>{f?.building} · {r.reading_type}</small>
                </div>
              );
            })}
          </div>
        </>
      )}
      {photo && (
        <div className="clay-back" onClick={() => setPhoto(null)} onKeyDown={(e) => e.key === 'Escape' && setPhoto(null)}>
          <div className="clay clay-win" style={{ '--x': '0px', '--y': '0px' } as React.CSSProperties} role="dialog" aria-modal="true" aria-label="Meter photo" onClick={(e) => e.stopPropagation()}>
            <button autoFocus className="clay-chip" onClick={() => setPhoto(null)}>✕ Flat {photo.flat}</button>
            <img src={photo.src} alt="Meter" className="w-full mt-4 rounded-2xl" />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
