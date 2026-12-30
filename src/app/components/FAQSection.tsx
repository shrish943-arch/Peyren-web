'use client';

const faqs = [
  {
    q: 'Can I manage more than one building?',
    a: 'Yes. Add all your buildings, floors and flats to one owner account.',
  },
  {
    q: 'How are electricity bills calculated?',
    a: 'Peyren subtracts the previous meter reading from the new one and multiplies the units used by the building’s rate.',
  },
  {
    q: 'Is a photo required for each reading?',
    a: 'Yes. Every new reading must include a meter photo.',
  },
  {
    q: 'Do tenants need their own login?',
    a: 'Yes. They join a flat with your approval and use their own login to view bills and submit readings.',
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="w">
      <div className="text-center mb-16">
        <div className="lab">06 / FAQ</div>
        <h2>Good to know.</h2>
        <p className="m mt-4">Answers to the questions owners and tenants ask before getting started.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <details key={faq.q} className="c">
            <summary className="list-none cursor-pointer">{faq.q}</summary>
            <p className="m mt-3">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}