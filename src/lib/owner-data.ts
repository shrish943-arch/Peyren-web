import { getSupabase } from '@/lib/supabase';

export const check = (r: { data: any; error: any }) => { if (r.error) throw r.error; return r.data ?? []; };
export const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const thisMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);
export const monthName = (m: string) => new Date(`${m.slice(0, 7)}-15`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

// All flats of this owner, each with its building name and current tenant name.
export async function ownerFlats(ownerId: string) {
  const db = getSupabase() as any;
  const buildings = check(await db.from('buildings').select('name,floors(flats(id,flat_number))').eq('owner_id', ownerId));
  const stays = check(await db.from('tenancies').select('tenant_id,flat_id').eq('owner_id', ownerId).eq('status', 'active'));
  const people = stays.length ? check(await db.from('tenants').select('id,full_name').in('id', stays.map((s: any) => s.tenant_id))) : [];
  return buildings.flatMap((b: any) => b.floors.flatMap((f: any) => f.flats.map((x: any) => {
    const stay = stays.find((s: any) => s.flat_id === x.id);
    return { ...x, building: b.name, occupied: !!stay, tenant: people.find((p: any) => p.id === stay?.tenant_id)?.full_name };
  })));
}
