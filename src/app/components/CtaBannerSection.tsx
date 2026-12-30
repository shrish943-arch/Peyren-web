'use client';

function layer(cls: string, seed: number) {
  let n = seed;
  let out = '';
  let x = 0;
  const r = (m: number) => {
    n = (n * 73 + 41) % 997;
    return n % m;
  };
  const rects: string[] = [];
  while (x < 1200) {
    const w = Math.min(50 + r(60), 1200 - x);
    const h = 70 + r(120);
    const y = 200 - h;
    rects.push(
      `<rect x="${x}" y="${y}" width="${w - 6}" height="${h}" rx="3" fill="#4a2a18" />`
    );
    for (let a = x + 9; a < x + w - 18; a += 16) {
      for (let b = y + 12; b < 188; b += 22) {
        if (r(3) === 0) {
          rects.push(
            `<rect class="win" x="${a}" y="${b}" width="7" height="10" fill="#ffe9ae" style="animation-delay:-${r(30) / 10}s" />`
          );
        }
      }
    }
    x += w;
  }
  const svg = `<svg viewBox="0 0 1200 200" preserveAspectRatio="none">${rects.join('')}</svg>`;
  return (
    <div className={`sky ${cls}`} key={cls} dangerouslySetInnerHTML={{ __html: svg + svg }} />
  );
}

export default function CtaBannerSection() {
  return (
    <section className="cta" style={{ textAlign: 'center' }}>
      <div className="city" aria-hidden="true">
        {layer('far', 17)}
        {layer('near', 311)}
      </div>
      <div className="lab">A better way to manage rentals</div>
      <h2>Your next rent day, sorted.</h2>
      <p className="m">
        Start with one building. Add the rest when you’re ready.
      </p>
      <br />
      <a className="btn" href="/sign-up-login" style={{ textDecoration: 'none' }}>
        Get started ↗
      </a>
    </section>
  );
}
