'use client';

export default function LandingNav() {
  return (
    <nav className="w">
      <a className="logo" href="#" style={{ textDecoration: 'none' }}>
        <i>▥</i>peyren
      </a>
      <div className="links">
        <a
          onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Features
        </a>
        <a
          onClick={() =>
            document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
          }
        >
          How it works
        </a>
        <a
          onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Pricing
        </a>
      </div>
      <div>
        <a className="btn" href="/sign-up-login" style={{ textDecoration: 'none' }}>
          Log in
        </a>
        <a className="btn" href="/sign-up-login" style={{ textDecoration: 'none' }}>
          Get started ↗
        </a>
      </div>
    </nav>
  );
}