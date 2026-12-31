'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import type { Building, Flat, Bill, JoinRequest } from '@/lib/types';

export default function OverviewPage() {
  const { profile } = useAuth();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [pendingBills, setPendingBills] = useState<Bill[]>([]);
  const [pendingRequests, setPendingRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const client = getSupabase();
      if (!client) {
        setLoading(false);
        return;
      }
      const ownerId = profile?.id;
      if (!ownerId) {
        setLoading(false);
        return;
      }

      const [bRes, fRes, billRes, reqRes] = await Promise.all([
        client.from('buildings').select('*').eq('owner_id', ownerId),
        client
          .from('flats')
          .select('*, floors!inner(buildings!inner(id, owner_id))')
          .eq('floors.buildings.owner_id', ownerId),
        client
          .from('bills')
          .select('*, flats!inner(floors!inner(buildings!inner(owner_id)))')
          .eq('flats.floors.buildings.owner_id', ownerId)
          .eq('status', 'pending'),
        client.from('join_requests').select('*').eq('status', 'pending'),
      ]);

      if (bRes.error) setError(bRes.error.message);
      if (fRes.error) setError(fRes.error.message);
      if (billRes.error) setError(billRes.error.message);
      if (reqRes.error) setError(reqRes.error.message);

      if (!bRes.error) setBuildings(bRes.data ?? []);
      if (!fRes.error) setFlats(fRes.data ?? []);
      if (!billRes.error) setPendingBills(billRes.data ?? []);
      if (!reqRes.error) setPendingRequests(reqRes.data ?? []);
      setLoading(false);
    };

    load();
  }, [profile?.id]);

  const totalFlats = flats.length;
  const occupiedFlats = flats.filter((f) => f.status === 'occupied').length;
  const pendingElectricity = pendingBills.reduce((sum, b) => sum + b.electricity_charge, 0);

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse">Loading…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="rounded-xl border border-destructive p-6 bg-destructive/10">
          <p className="text-sm text-destructive">Query failed: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Workspace › Overview
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good morning, {profile?.full_name ?? 'there'}.
          </h1>
          <p className="text-muted-foreground">
            Here&rsquo;s what&rsquo;s happening across your properties this month.
          </p>
        </div>
        <a className="btn" href="/owner-dashboard/buildings?add=1">+ Add building</a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Buildings</p>
          <p className="text-lg font-semibold text-foreground">{buildings.length}</p>
          <p className="text-xs text-muted-foreground">Across your properties</p>
        </div>
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Occupancy</p>
          <p className="text-lg font-semibold text-foreground">
            {occupiedFlats} / {totalFlats}
          </p>
          <p className="text-xs text-muted-foreground">
            {totalFlats - occupiedFlats} flats vacant
          </p>
        </div>
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Pending electricity</p>
          <p className="text-lg font-semibold text-foreground">
            ₹{pendingElectricity.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted-foreground">
            {pendingBills.length} bills awaiting payment
          </p>
        </div>
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Tenant requests</p>
          <p className="text-lg font-semibold text-foreground">{pendingRequests.length}</p>
          <p className="text-xs text-muted-foreground">Waiting for approval</p>
        </div>
      </div>

      <div className="rounded-xl border border-background p-6 bg-card">
        <h2 className="text-lg font-semibold text-foreground mb-4">Your buildings</h2>
        {buildings.length === 0 ? (
          <p className="text-muted-foreground">No buildings yet. Add your first building to get started.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-2 text-xs uppercase tracking-widest text-muted-foreground">Building</th>
                  <th className="pb-2 text-xs uppercase tracking-widest text-muted-foreground">Location</th>
                  <th className="pb-2 text-xs uppercase tracking-widest text-muted-foreground">Occupancy</th>
                  <th className="pb-2 text-xs uppercase tracking-widest text-muted-foreground">Pending bills</th>
                  <th className="pb-2 text-xs uppercase tracking-widest text-muted-foreground">Details</th>
                </tr>
              </thead>
              <tbody>
                {buildings.map((b) => {
                  const buildingFlats = (flats as any[]).filter(
                    (f) => f.floors?.buildings?.id === b.id
                  );
                  const occ = buildingFlats.filter((f) => f.status === 'occupied').length;
                  const pending = pendingBills.filter((bill) => bill.flat_id && buildingFlats.some((f) => f.id === bill.flat_id)).length;
                  return (
                    <tr key={b.id} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 font-medium text-foreground">{b.name}</td>
                      <td className="py-3 text-muted-foreground">
                        {b.city}, {b.state}
                      </td>
                      <td className="py-3">{occ} / {buildingFlats.length} flats</td>
                      <td className="py-3">{pending} pending</td>
                      <td className="py-3">
                        <a href="/owner-dashboard/buildings" className="text-xs text-foreground underline underline-offset-4 hover:text-primary">
                          View &rarr;
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-background p-6 bg-card">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent meter readings</h2>
          <p className="text-muted-foreground text-sm">No recent meter readings.</p>
        </div>
        <div className="rounded-xl border border-background p-6 bg-card">
          <h2 className="text-lg font-semibold text-foreground mb-4">Tenant requests</h2>
          {pendingRequests.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending tenant requests.</p>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((r) => (
                <div key={r.id} className="p-3 rounded-lg border border-border bg-background">
                  <p className="font-medium text-foreground">{r.full_name}</p>
                  <p className="text-xs text-muted-foreground">{r.email}</p>
                  <p className="text-xs text-muted-foreground">Status: {r.status}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
