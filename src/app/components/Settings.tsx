'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { inr } from '@/lib/owner-data';

const field = 'block w-full border rounded-lg px-3 py-2 mt-1 bg-card';

export default function Settings({ role }: { role: 'owner' | 'tenant' }) {
  const { profile, signOut, refreshProfile } = useAuth() as any;
  const router = useRouter();
  const [tab, setTab] = useState('Profile');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [prefs, setPrefs] = useState<{ chat: boolean; reminders: boolean } | null>(null);
  const [plan, setPlan] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [usage, setUsage] = useState<[string, number][]>([]);
  const groups: [string, [string, string][]][] = [
    ['Account', [['👤', 'Profile'], ['🔒', 'Security']]],
    ['App', [['🔔', 'Notifications']]],
    ...(role === 'owner' ? [['Billing', [['💳', 'Plan']]] as [string, [string, string][]]] : []),
    ['Support', [['❓', 'Help'], ['📄', 'Legal']]],
  ];
  const about: Record<string, string> = { Profile: 'Your name and contact details', Security: 'Password, log out and account deletion', Notifications: 'Alerts on your phone', Plan: 'Your plan and what you use', Help: 'Common questions and support', Legal: 'Policies and about Peyren' };

  useEffect(() => {
    setNote('');
    setError('');
    if (!profile) return;
    const db = getSupabase() as any;
    if (tab === 'Notifications') {
      db.from('notification_prefs').select('chat,reminders').eq('user_id', profile.id).maybeSingle()
        .then(({ data, error }: any) => (error ? setError(error.message) : setPrefs(data ?? { chat: true, reminders: true })));
    }
    if (tab === 'Plan') {
      db.from('subscriptions').select('*, plans(name,price)').eq('owner_id', profile.id).order('created_at', { ascending: false }).limit(1)
        .then(({ data, error }: any) => (error ? setError(error.message) : setPlan(data?.[0] ?? {})));
      db.from('plans').select('id,name,price').eq('is_active', true).order('display_order').then(({ data }: any) => setPlans(data ?? []));
      db.from('buildings').select('floors(flats(status))').eq('owner_id', profile.id).then(({ data }: any) => {
        const flats = (data ?? []).flatMap((b: any) => b.floors.flatMap((x: any) => x.flats));
        setUsage([['Buildings', data?.length ?? 0], ['Flats', flats.length], ['Occupied', flats.filter((x: any) => x.status === 'occupied').length]]);
      });
    }
  }, [tab, profile]);

  // Runs one change and reports the result.
  const run = async (work: (db: any) => PromiseLike<{ error: any }>, done: string) => {
    setBusy(true);
    setNote('');
    setError('');
    const { error } = await work(getSupabase());
    if (error) setError(error.message);
    else setNote(done);
    setBusy(false);
    return !error;
  };

  const saveName = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get('name')).trim();
    if (!name) return;
    if (await run((db) => db.from('user_profiles').update({ full_name: name }).eq('id', profile.id), 'Name saved ✓')) await refreshProfile?.();
  };

  const changePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('next') !== f.get('again')) return setError('The two new passwords do not match.');
    const ok = await run(async (db) => {
      const check = await db.auth.signInWithPassword({ email: profile.email, password: f.get('current') });
      if (check.error) return { error: { message: 'Current password is not correct.' } };
      return db.auth.updateUser({ password: f.get('next') });
    }, 'Password changed ✓');
    if (ok) form.reset();
  };

  const toggle = async (key: 'chat' | 'reminders') => {
    if (!prefs || busy) return;
    const next = { ...prefs, [key]: !prefs[key] };
    if (await run((db) => db.rpc('set_notification_prefs', { p_chat: next.chat, p_reminders: next.reminders }), 'Saved ✓')) setPrefs(next);
  };

  return (
    <>
      <div className="set-wrap">
        <div className="set-tabs">
          <h3>Settings</h3>
          {groups.map(([group, items]) => (
            <div key={group} className="set-group">
              <small>{group}</small>
              {items.map(([icon, t]) => (
                <button key={t} className={tab === t ? 'on' : ''} aria-pressed={tab === t} onClick={() => setTab(t)}><i>{icon}</i>{t}</button>
              ))}
            </div>
          ))}
        </div>
        <div key={tab} className="set-panel">
          <h3>{tab}</h3>
          <p className="set-sub">{about[tab]}</p>
          {error && <p role="alert" className="text-red-700 mb-3">{error}</p>}
          {note && <p role="status" className="clay-tile mb-3">{note}</p>}

          {tab === 'Profile' && profile && (
            <form onSubmit={saveName}>
              <div className="flex items-center gap-4">
                <span className="clay-face">{(profile.full_name || '?').slice(0, 1).toUpperCase()}</span>
                <span><b className="block">{profile.full_name}</b><small>{role === 'owner' ? 'Property owner' : 'Tenant'}</small></span>
              </div>
              <label className="block mt-5 font-semibold">Full name<input name="name" defaultValue={profile.full_name} required className={field} /></label>
              <label className="block mt-3 font-semibold">Email<input value={profile.email ?? ''} readOnly className={field} /></label>
              <label className="block mt-3 font-semibold">Phone<input value={profile.phone ?? 'Not added'} readOnly className={field} /></label>
              <p className="mt-2 text-sm">Change email or phone in the mobile app, where it is verified with a code.</p>
              <button className="btn mt-4" disabled={busy}>Save</button>
            </form>
          )}

          {tab === 'Security' && (
            <>
              <h3>Change password</h3>
              <form onSubmit={changePassword}>
                <label className="block mt-3 font-semibold">Current password<input name="current" type="password" required className={field} /></label>
                <label className="block mt-3 font-semibold">New password<input name="next" type="password" minLength={8} required className={field} /></label>
                <label className="block mt-3 font-semibold">Confirm new password<input name="again" type="password" minLength={8} required className={field} /></label>
                <button className="btn mt-4" disabled={busy}>Change password</button>
              </form>
              <p className="mt-2 text-sm">If you sign in with Google, manage your password with Google.</p>
              <button className="btn alt mt-6" onClick={async () => { await signOut(); router.replace('/login'); }}>Log out</button>
              <div className="set-card mt-6">
                <b className="block">Delete account</b>
                <small className="block">This opens an email to our support team. Nothing is deleted until they process it.</small>
                <a className="clay-chip inline-block mt-3" href={`mailto:support@peyren.in?subject=${encodeURIComponent('Delete my Peyren account')}&body=${encodeURIComponent(`Please delete my Peyren account.\n\nAccount email: ${profile?.email ?? ''}`)}`}>Request deletion</a>
              </div>
            </>
          )}

          {tab === 'Notifications' && (
            <>
              <h3>Phone alerts</h3>
              <p className="text-sm">These apply to alerts from the mobile app.</p>
              {!prefs && !error && <p className="mt-3">Loading…</p>}
              {prefs && ([['chat', 'Chat alerts', 'New messages'], ['reminders', 'Reading reminders', 'Reminders to send meter readings']] as const).map(([k, title, text]) => (
                <button key={k} role="switch" aria-checked={prefs[k]} className="set-row" onClick={() => toggle(k)}>
                  <span><b className="block">{title}</b><small>{text}</small></span><i className={`set-switch ${prefs[k] ? 'on' : ''}`} />
                </button>
              ))}
            </>
          )}

          {tab === 'Plan' && (
            <>
              {!plan && !error && <p>Loading…</p>}
              {plan && <div className="set-card"><small>Current plan</small><b className="block">{plan.plans ? `${plan.plans.name} · ${inr(plan.plans.price)} · ${plan.status}` : 'No paid plan yet'}</b></div>}
              <div className="grid grid-cols-3 gap-3 mt-3">
                {usage.map(([k, n]) => <div key={k} className="set-card"><small>{k}</small><b className="block text-2xl">{n}</b></div>)}
              </div>
              {plans.map((p) => <div key={p.id} className="set-row"><b>{p.name}</b><span>{inr(p.price)}</span></div>)}
            </>
          )}

          {tab === 'Help' && (
            <>
              {(role === 'owner'
                ? [['How do I add a building?', 'Open Buildings and press Add building. Then add its flats.'], ['How does a tenant join?', 'Share your building code. Approve their request under Tenants.'], ['How are electricity bills calculated?', 'Units used are multiplied by your building’s rate.'], ['Where do I create a bill?', 'Bills are created in the mobile app and then show here.']]
                : [['How do I join my building?', 'On Overview, enter the building code your owner gives you.'], ['How do I send a reading?', 'Open Send reading, enter the number and add a meter photo.'], ['Where are my bills?', 'Open Bill history.']]
              ).map(([q, a]) => <details key={q} className="set-card mb-3"><summary className="font-semibold cursor-pointer">{q}</summary><p className="mt-2">{a}</p></details>)}
              <div className="flex flex-wrap gap-3 mt-4">
                <a className="clay-chip" href="mailto:support@peyren.in">Contact support</a>
                <a className="clay-chip" href="mailto:support@peyren.in?subject=Bug%20report">Report a bug</a>
                <a className="clay-chip" href="/#docs">Guides</a>
              </div>
            </>
          )}

          {tab === 'Legal' && (
            <>
              <div className="set-row"><b>Privacy policy</b><small>Not published yet</small></div>
              <div className="set-row"><b>Terms of use</b><small>Not published yet</small></div>
              <div className="set-row"><b>Refunds and cancellation</b><small>Not published yet</small></div>
              <div className="set-row"><b>About</b><Link href="/">Peyren home page →</Link></div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
