'use client';
import React from 'react';

const ownerStats = [
  ['Flats', 14, ''],
  ['Rent paid', '12 / 14', ''],
  ['Join requests', 2, ''],
];

const ownerRows = [
  ['Flat 302 · Meter reading', 'Photo attached'],
  ['Flat 401 · Rent', 'Pending'],
];

const tenantStats = [
  ['Electricity due', '₹1,044', ''],
  ['Used', '116 units', ''],
  ['Reading sent', '18 Dec', ''],
];

const tenantRows = [
  ['December electricity bill', 'Open PDF ↗'],
  ['Meter photo', 'Submitted ✓'],
];

export default function TwoViewsSection() {
  const [view, setView] = React.useState<'Owner' | 'Tenant'>('Owner');
  const isOwner = view === 'Owner';

  return (
    <section className="w" id="two-views">
      <div className="lab">04 / Two views</div>
      <h2>The right view for each role.</h2>
      <p className="m">
        Owners and tenants sign in separately and see only what they need.
      </p>
      <div className="seg vseg" className={isOwner ? '' : 't'}>
        {['Owner', 'Tenant'].map((r) => (
          <button
            key={r}
            className={view === r ? 'on' : ''}
            onClick={() => setView(r as 'Owner' | 'Tenant')}
          >
            {r} view
          </button>
        ))}
      </div>
      <div
        className={`panel ${isOwner ? 'fromL' : 'fromR'}`}
        style={{ background: `var(${isOwner ? '--mint' : '--sand'})` }}
      >
        <div>
          <div className="lab">For {isOwner ? 'owners' : 'tenants'}</div>
          <h2>
            {isOwner ? "Know exactly what's due." : 'Know what you owe and how to pay.'}
          </h2>
          <p className="m">
            {isOwner
              ? 'Check occupancy, review readings and keep rent collection on track.'
              : "Send your meter photo, view your bills and scan the QR code to pay."}
          </p>
        </div>
        <div className="c">
          <h3>{isOwner ? 'Property overview' : 'My flat · 302'}</h3>
          {(() => {
            const stats = isOwner ? ownerStats : tenantStats;
            return (
              <div className="g" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(90px,1fr))' }}>
                {stats.map(([l, n, s]) => (
                  <div key={l} className="c">
                    <div className="lab">{l}</div>
                    <div className="n">{n}</div>
                    {s && <small className="m">{s}</small>}
                  </div>
                ))}
              </div>
            );
          })()}
          {(() => {
            const rows = isOwner ? ownerRows : tenantRows;
            return (
              <div className="scroll mt">
                {rows.map(([x, y]) => (
                  <div key={x} className="row">
                    <span>{x}</span>
                    <span className="ok">{y}</span>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>
    </section>
  );
}
