'use client';

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'Property Owner',
    location: 'Mumbai',
    text: 'Peyren has completely transformed how I manage my properties. Rent collection is now automated and my tenants love the app.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Tenant',
    location: 'Delhi',
    text: 'Paying rent and submitting maintenance requests has never been easier. The app is intuitive and reliable.',
    rating: 5,
  },
  {
    name: 'Amit Patel',
    role: 'Property Owner',
    location: 'Bangalore',
    text: 'Excellent platform for managing multiple buildings. The dashboard gives me a clear overview of everything.',
    rating: 4,
  },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="w mx-auto px-4">
      <div className="text-center mb-16">
        <div className="lab">Trusted by property owners</div>
        <h2>Hear from our community.</h2>
        <p className="m mt-4">Owners and tenants share their experience with Peyren.</p>
      </div>

      <div className="g">
        {testimonials.map((t) => (
          <div key={t.name} className="c tilt">
            <div className="flex mb-4" style={{ color: 'var(--rust)' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className={star <= t.rating ? '★' : '☆'}>
                  {star <= t.rating ? '★' : '☆'}
                </span>
              ))}
            </div>
            <p className="m mb-6" style={{ fontStyle: 'italic' }}>{t.text}</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full" style={{ background: 'var(--sand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'var(--rust)', fontWeight: '700', fontSize: '14px' }}>{t.name.split(' ').map((n) => n[0]).join('')}</span>
              </div>
              <div>
                <div className="text-sm font-bold">{t.name}</div>
                <div className="text-xs" style={{ color: 'var(--mut)' }}>{t.role}, {t.location}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}