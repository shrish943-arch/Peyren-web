'use client';

const before = [
  ['<b>The notebook</b>', 'Which flat paid rent?', 'm'],
  ['<b>The spreadsheet</b>', 'Was that meter reading entered?', 'm'],
  ['<b>The chat thread</b>', "Where's the meter photo?", 'm'],
];

const after = [
  ['✓ <b>Rent is up to date</b>', '12 of 14 flats paid', 'm'],
  ['✓ <b>Reading received</b>', 'Flat 302 photo attached', 'm'],
  ['✓ <b>Bill ready to share</b>', 'PDF with a UPI QR code', 'm'],
];

export default function ScatteredToSortedSection() {
  return (
    <section className="w" id="scattered-to-sorted">
      <div className="lab">01 / The old way, upgraded</div>
      <h2>From scattered to sorted.</h2>
      <p className="m">
        Stop checking three places to answer one simple question: who&rsquo;s paid?
      </p>
      <div className="g" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <div className="c" style={{ background: 'var(--sand)' }}>
          <div className="lab">Before / three places to check</div>
          {before.map(([x, y, c]) => (
            <div key={x} className="row">
              <span dangerouslySetInnerHTML={{ __html: x }} />
              <span className={c} dangerouslySetInnerHTML={{ __html: y }} />
            </div>
          ))}
        </div>
        <div className="c" style={{ background: 'var(--mint)' }}>
          <div className="lab">After / one place to look</div>
          {after.map(([x, y, c]) => (
            <div key={x} className="row">
              <span dangerouslySetInnerHTML={{ __html: x }} />
              <span className={c} dangerouslySetInnerHTML={{ __html: y }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
