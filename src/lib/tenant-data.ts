import { getSupabase } from '@/lib/supabase';
import { check } from '@/lib/owner-data';

// The signed-in tenant's current flat and every past stay.
export async function myHome(userId: string) {
  const db = getSupabase() as any;
  const me = check(await db.from('tenants').select('id').eq('auth_user_id', userId));
  const stays = me.length ? check(await db.from('tenancies').select('id,flat_id,building_id,move_in_date,move_out_date,status').in('tenant_id', me.map((t: any) => t.id)).order('move_in_date', { ascending: false })) : [];
  const active = stays.find((s: any) => s.status === 'active') ?? null;
  const flats = stays.length ? check(await db.from('flats').select('id,flat_number,rent_amount').in('id', stays.map((s: any) => s.flat_id))) : [];
  const buildings = stays.length ? check(await db.from('buildings').select('id,name,rate_per_unit').in('id', stays.map((s: any) => s.building_id))) : [];
  const label = (s: any) => `${buildings.find((b: any) => b.id === s.building_id)?.name ?? 'Building'} · Flat ${flats.find((f: any) => f.id === s.flat_id)?.flat_number ?? ''}`;
  return {
    stays: stays.map((s: any) => ({ ...s, label: label(s) })),
    active: active && { ...active, label: label(active), flat: flats.find((f: any) => f.id === active.flat_id), building: buildings.find((b: any) => b.id === active.building_id) },
  };
}
