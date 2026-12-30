'use client';

const features = [
  ['▥ Buildings & flats', 'Organise every building, floor and flat in one place.'],
  ['♙ Tenants & join requests', 'Share an invite and approve requests for the right flat.'],
  ['◉ Meter readings', 'Every reading needs a photo, so there’s a record to check.'],
  ['ϟ Automatic bills', 'Peyren multiplies units used by your building’s rate.'],
  ['▤ Rent tracking', 'See what’s paid, what’s due and what needs a reminder.'],
  ['▦ PDF bills with UPI QR', 'Share a clear PDF with a QR code tenants can scan to pay.'],
  ['▢ Chat', 'Keep rental questions and replies together, not in personal chats.'],
];

export default function FeaturesSection() {
  return (
    <section id="features" className="w">
      <div className="text-center mb-16">
        <div className="lab">02 / Features</div>
        <h2>Everything under one roof.</h2>
        <p className="m mt-4">The tools you need from the day a tenant moves in to the day they move out.</p>
      </div>

      <div className="g">
        {features.map(([h, p]) => (
          <div key={h} className="c tilt">
            <h3>{h}</h3>
            <p className="m">{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}