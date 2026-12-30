'use client';
import Link from 'next/link';

export default function LandingFooter() {
  return (
    <footer className="footer">
      <div className="w cols">
        <div>
          <div className="logo" style={{ textDecoration: 'none', color: '#fdf3e6' }}>
            <i>▥</i>peyren
          </div>
          <p style={{ color: '#d9c3b0', marginTop: '14px', maxWidth: '260px' }}>Flats, rent and electricity bills in one place.</p>
        </div>
        <div>
          <b>Product</b>
          <Link href="#features">Features</Link>
          <Link href="#how-it-works">How it works</Link>
          <Link href="#pricing">Pricing</Link>
        </div>
        <div>
          <b>Account</b>
          <Link href="/sign-up-login">Log in</Link>
          <Link href="/sign-up-login">Get started</Link>
        </div>
        <div>
          <b>Help</b>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Docs</a>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Getting started</a>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Contact</a>
          <Link href="/">Sitemap</Link>
        </div>
        <div>
          <b>Legal</b>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Privacy</a>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Terms</a>
          <a href="#" onClick={(e) => { e.preventDefault(); }}>Refunds</a>
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top ↑</a>
        </div>
      </div>
      <div className="w" style={{ color: '#d9c3b0', marginTop: '40px' }}>© 2026 Peyren</div>
      <div className="big" aria-hidden="true">
        {[...'peyren'].map((l, i) => (
          <span key={l} style={{ animationDelay: `${i * 0.18}s` }}>
            {l}
          </span>
        ))}
      </div>
    </footer>
  );
}