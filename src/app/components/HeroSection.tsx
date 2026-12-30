'use client';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="hero relative overflow-hidden">
      <div className="w mx-auto relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <span className="pill warn">● BUILT FOR INDIAN LANDLORDS</span>
          <h1 className="mt-6 mb-4">Goodbye, rent notebooks.<em>Hello, Peyren.</em></h1>
          <p className="m mt-4">Manage flats, rent and electricity bills in one place, without digging through notebooks or chats.</p>
          <div className="cta-row mt-8">
            <Link href="/sign-up-login" className="btn">
              Get started ↗
            </Link>
            <button className="btn alt" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              See how it works <span className="arr">↓</span>
            </button>
          </div>
        </div>
      </div>

      <div className="stage mx-auto max-w-[430px]">
        <img src="/building.webp" alt="Building" />
        <div className="tag" style={{ top: '16px', left: '16px' }}>₹9 / unit</div>
        <div className="tag" style={{ bottom: '16px', right: '16px' }}>Flat 302</div>
      </div>
    </section>
  );
}