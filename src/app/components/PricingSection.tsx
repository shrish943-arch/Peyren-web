'use client';
import React from 'react';

const plans = [
  {
    name: 'Essentials',
    desc: 'For your first few flats',
    price: '299',
    features: ['Building and flat records', 'Photo-backed meter readings', 'PDF bills with UPI QR'],
    popular: false,
  },
  {
    name: 'Portfolio',
    desc: 'For owners managing more flats',
    price: '699',
    features: ['Everything in Essentials', 'Tenant join requests and chat', 'Rent tracking across buildings'],
    popular: true,
  },
  {
    name: 'Multi-property',
    desc: 'For larger rental portfolios',
    price: '1,499',
    features: ['Everything in Portfolio', 'Manage multiple buildings', 'Help getting your portfolio set up'],
    popular: false,
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="w">
      <div className="text-center mb-16">
        <div className="lab">05 / Pricing</div>
        <h2>A plan for every property.</h2>
        <p className="m mt-4">Illustrative prices in INR. Final plans and prices to be confirmed.</p>
      </div>

      <div className="g">
        {plans.map((plan, i) => (
          <div
            key={plan.name}
            className={`c tilt ${plan.popular ? 'popular' : ''}`}
            style={plan.popular ? { background: 'var(--dk)', color: '#fdf3e6' } : undefined}
          >
            <h3>{plan.name}</h3>
            <p className="m">{plan.desc}</p>
            <p className="n mt-4">₹{plan.price} <span style={{ fontSize: '13px' }}> / month</span></p>
            <div style={{ margin: '12px 0' }}>
              {plan.features.map((f) => (
                <React.Fragment key={f}>
                  ✓ {f}<br />
                </React.Fragment>
              ))}
            </div>
            <a href="/sign-up-login" className={`btn ${plan.popular ? 'alt' : ''} mt-4`}>
              Get started ↗
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}