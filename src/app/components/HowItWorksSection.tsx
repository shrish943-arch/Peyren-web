'use client';

const steps = [
  ['01 Add your building', 'Set up floors, flats and your electricity rate.'],
  ['02 Your tenant joins', 'Send an invite and approve the request.'],
  ['03 Submit a meter photo', 'Enter the reading and attach the required photo.'],
  ['04 The bill is ready', 'Peyren calculates the total and creates a PDF with a UPI QR code.'],
];

export default function HowItWorksSection() {
  return (
    <section className="dark" id="h">
      <div className="w">
        <div className="lab">03 / How it works</div>
        <h2>From move-in to billed.</h2>
        <p className="m">Four simple steps. No new spreadsheet to set up.</p>
        <div className="g">
          {steps.map(([title, desc]) => (
            <div key={title} className="c">
              <h3>{title}</h3>
              <p className="m">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}