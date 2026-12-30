'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getSupabase } from '@/lib/supabase';
import type { Tenant, Flat, Building, Bill, ElectricityMeter } from '@/lib/types';

export default function OverviewPage() {
  const { profile } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [flat, setFlat] = useState<Flat | null>(null);
  const [building, setBuilding] = useState<Building | null>(null);
  const [electricityDue, setElectricityDue] = useState<Bill | null>(null);
  const [rentPaid, setRentPaid] = useState<boolean>(false);
  const [latestReading, setLatestReading] = useState<ElectricityMeter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const client = getSupabase();
      if (!client) {
        setLoading(false);
        return;
      }
      const authUserId = profile?.id;
      if (!authUserId) {
        setLoading(false);
        return;
      }

      const [tRes] = await Promise.all([
        client.from('tenants').select('*').eq('auth_user_id', authUserId).single(),
      ]) as any;

      if (tRes.error) setError(tRes.error.message);

      if (!tRes.error && tRes.data) {
        setTenant(tRes.data);

        const [tenRes, fRes, bRes, billRes, meterRes] = await Promise.all([
          client
            .from('tenancies')
            .select('*')
            .eq('tenant_id', tRes.data.id)
            .eq('status', 'active')
            .single(),
          client.from('flats').select('*').eq('id', tRes.data.flat_id).single(),
          client
            .from('buildings')
            .select('*')
            .eq('id', (tRes.data as any).building_id)
            .single(),
          client
            .from('bills')
            .select('*')
            .eq('tenant_id', tRes.data.id)
            .order('created_at', { ascending: false })
            .limit(1),
          client
            .from('electricity_meters')
            .select('*')
            .eq('flat_id', tRes.data.flat_id)
            .order('submitted_at', { ascending: false })
            .limit(1),
        ]) as any;

        if (tenRes.error) setError(tenRes.error.message);
        if (fRes.error) setError(fRes.error.message);
        if (bRes.error) setError(bRes.error.message);
        if (billRes.error) setError(billRes.error.message);
        if (meterRes.error) setError(meterRes.error.message);

        if (!tenRes.error && tenRes.data) {
          const [f2Res, b2Res] = await Promise.all([
            client.from('flats').select('*').eq('id', tenRes.data.flat_id).single(),
            client.from('buildings').select('*').eq('id', tenRes.data.building_id).single(),
          ]) as any;
          if (f2Res.error) setError(f2Res.error.message);
          if (b2Res.error) setError(b2Res.error.message);
          if (!f2Res.error && f2Res.data) setFlat(f2Res.data);
          if (!b2Res.error && b2Res.data) setBuilding(b2Res.data);
        } else if (!fRes.error && fRes.data) {
          setFlat(fRes.data);
          if (!bRes.error && bRes.data) setBuilding(bRes.data);
        }
        if (!billRes.error && billRes.data?.[0]) setElectricityDue(billRes.data[0]);
        if (!billRes.error) {
          const latest = billRes.data?.[0];
          setRentPaid(latest ? latest.status === 'paid' : false);
        }
        if (!meterRes.error && meterRes.data?.[0]) setLatestReading(meterRes.data[0]);
      }

      setLoading(false);
    };

    load();
  }, [profile?.id]);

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

  if (!tenant || !flat || !building) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Workspace › Overview
            </p>
            <h1 className="text-2xl font-bold text-foreground">Hello, {profile?.full_name ?? 'there'}.</h1>
          </div>
        </div>
        <div className="rounded-xl border border-background p-6 bg-card">
          <p className="text-muted-foreground">
            No flat is linked to your account yet. Please ask your owner to approve your join request.
          </p>
        </div>
      </div>
    );
  }

  const electricityAmount = electricityDue?.electricity_charge ?? 0;
  const rentAmount = flat.rent_amount;
  const readingValue = latestReading?.reading_value;
  const readingMonth = latestReading?.reading_month;
  const readingPhoto = latestReading?.reading_photo_url;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Workspace › Overview
          </p>
          {readingMonth ? (
            <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs border border-border">
              {String(readingMonth)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Hello, {tenant.full_name.split(' ')[0]}.
          </h1>
          <p className="text-muted-foreground">
            {building.name} › Flat {flat.flat_number}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Electricity due</p>
          <p className="text-lg font-semibold text-foreground">
            ₹{electricityAmount.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted-foreground">
            {electricityDue ? 'Payment pending' : 'No pending bill'}
          </p>
        </div>
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">December rent</p>
          <p className="text-lg font-semibold text-foreground">
            ₹{rentAmount.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-muted-foreground">
            {rentPaid ? 'Paid' : 'Pending'}
          </p>
        </div>
        <div className="rounded-xl border border-background p-4 bg-card">
          <p className="text-sm text-muted-foreground">Latest reading</p>
          <p className="text-lg font-semibold text-foreground">
            {readingValue ? `${readingValue} kWh` : '—'}
          </p>
          <p className="text-xs text-muted-foreground">
            {readingPhoto ? 'Photo attached' : 'No reading yet'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-background p-6 bg-card">
        <h2 className="text-lg font-semibold text-foreground mb-4">Your flat</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg border border-border bg-background">
            <p className="text-xs text-muted-foreground">Building</p>
            <p className="text-sm font-medium text-foreground">{building.name}</p>
          </div>
          <div className="p-3 rounded-lg border border-border bg-background">
            <p className="text-xs text-muted-foreground">Flat number</p>
            <p className="text-sm font-medium text-foreground">{flat.flat_number}</p>
          </div>
          <div className="p-3 rounded-lg border border-border bg-background">
            <p className="text-xs text-muted-foreground">Monthly rent</p>
            <p className="text-sm font-medium text-foreground">
              ₹{rentAmount.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-3 rounded-lg border border-border bg-background">
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="text-sm font-medium text-foreground capitalize">{flat.status}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
