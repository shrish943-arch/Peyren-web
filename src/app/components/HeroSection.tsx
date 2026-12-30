'use client';

export default function HeroSection() {
  return (
    <section className="hero">
      <div>
        <span className="pill warn">● BUILT FOR INDIAN LANDLORDS</span>
        <h1 style={{ margin: '22px 0' }}>
          Goodbye, rent notebooks.<em>Hello, Peyren.</em>
        </h1>
        <p className="m">
          Manage flats, rent and electricity bills in one place, without digging through notebooks or chats.
        </p>
        <p className="cta-row">
          <a className="btn" href="/sign-up-login" style={{ textDecoration: 'none' }}>
            Get started ↗
          </a>
          <button
            className="btn alt"
            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
          >
            See how it works <span className="arr">↓</span>
          </button>
        </p>
      </div>
      <div className="stage" id="st">
        <img src="/building.webp" alt="Residential building with lit flats" />
        <span className="tag" style={{ top: '18%', right: '4%' }}>
          <b className="ok">✓ Photo verified</b><br />
          Meter reading received
        </span>
        <span className="tag" style={{ bottom: '12%', left: '4%' }}>
          <b style={{ color: 'var(--rust)' }}>₹ Bill ready</b><br />
          Flat 302 · ₹1,044
        </span>
      </div>
    </section>
  );
}