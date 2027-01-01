'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import { check } from '@/lib/owner-data';

type Person = { tenancy: string; name: string; sub: string };
const time = (d: string) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function Chat({ role }: { role: 'owner' | 'tenant' }) {
  const { profile } = useAuth();
  const [people, setPeople] = useState<Person[] | null>(null);
  const [active, setActive] = useState<Person | null>(null);
  const [conv, setConv] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLDivElement>(null);

  // Who can this user talk to? Only people with an active tenancy.
  useEffect(() => {
    if (!profile) return;
    (async () => {
      const db = getSupabase() as any;
      let list: Person[] = [];
      if (role === 'owner') {
        const stays = check(await db.from('tenancies').select('id,tenant_id,flat_id').eq('owner_id', profile.id).eq('status', 'active'));
        if (stays.length) {
          const names = check(await db.from('tenants').select('id,full_name').in('id', stays.map((s: any) => s.tenant_id)));
          const flats = check(await db.from('flats').select('id,flat_number').in('id', stays.map((s: any) => s.flat_id)));
          list = stays.map((s: any) => ({ tenancy: s.id, name: names.find((n: any) => n.id === s.tenant_id)?.full_name ?? 'Tenant', sub: `Flat ${flats.find((f: any) => f.id === s.flat_id)?.flat_number ?? ''}` }));
        }
      } else {
        const me = check(await db.from('tenants').select('id').eq('auth_user_id', profile.id));
        const stays = me.length ? check(await db.from('tenancies').select('id').in('tenant_id', me.map((t: any) => t.id)).eq('status', 'active')) : [];
        list = stays.map((s: any) => ({ tenancy: s.id, name: 'Your owner', sub: 'About your flat' }));
      }
      setPeople(list);
      if (list.length === 1) setActive(list[0]);
    })().catch((e) => setError(e.message));
  }, [profile, role]);

  useEffect(() => {
    setConv('');
    setMessages([]);
    setText('');
    if (!active) return;
    let live = true;
    (getSupabase() as any).rpc('get_or_create_conversation_for_tenancy', { p_tenancy_id: active.tenancy }).single()
      .then(({ data, error }: any) => { if (!live) return; if (error) setError(error.message); else setConv(data.id); });
    return () => { live = false; };
  }, [active]);

  const load = useCallback(async () => {
    if (!conv) return;
    const db = getSupabase() as any;
    const { data, error } = await db.from('messages').select('id,sender_id,content,created_at,read_at').eq('conversation_id', conv).order('created_at', { ascending: false }).limit(100);
    if (error) return setError(error.message);
    setMessages([...data].reverse());
    if (data.some((m: any) => !m.read_at && m.sender_id !== profile?.id)) await db.rpc('mark_conversation_messages_read', { p_conversation_id: conv });
  }, [conv, profile]);

  // Check for new messages every few seconds.
  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  const last = messages[messages.length - 1]?.id;
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [last]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || !conv || sending) return;
    setSending(true);
    const { error } = await (getSupabase() as any).from('messages').insert({ conversation_id: conv, sender_id: profile!.id, content });
    if (error) setError(error.message);
    else { setText(''); setError(''); await load(); }
    setSending(false);
  };

  return (
    <>
      <h1>Chat</h1>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      {!people && !error && <p className="mt-6">Loading…</p>}
      {people?.length === 0 && <p className="clay mt-6">{role === 'owner' ? 'Chat opens once a tenant is approved.' : 'Chat opens once your owner approves your flat.'}</p>}
      {!!people?.length && (
        <div className="chat-wrap">
          <div className="chat-people">
            {people.map((p) => (
              <button key={p.tenancy} className={`clay ${active?.tenancy === p.tenancy ? 'due' : ''}`} onClick={() => { setError(''); setActive(p); }}>
                <b className="block">{p.name}</b><small>{p.sub}</small>
              </button>
            ))}
          </div>
          <div className="clay chat-box">
            {!active ? <p>Choose a person to start.</p> : (
              <>
                <b>{active.name}</b>
                <div ref={box} className="chat-scroll">
                  {!messages.length && <p>No messages yet. Say hello.</p>}
                  {messages.map((m) => (
                    <div key={m.id} className={`chat-msg ${m.sender_id === profile?.id ? 'mine' : ''}`}>
                      <span>{m.content}</span>
                      <small>{time(m.created_at)}{m.sender_id === profile?.id && m.read_at ? ' · Read' : ''}</small>
                    </div>
                  ))}
                </div>
                <form onSubmit={send} className="flex gap-3">
                  <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Type a message" className="flex-1 min-w-0 border rounded-full px-4 py-2 bg-card" />
                  <button className="btn" disabled={!conv || sending || !text.trim()}>Send</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
