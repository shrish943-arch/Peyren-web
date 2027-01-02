import React from 'react';

// Small bar graph. Each bar may stack several values.
export default function Bars({ data, colors, format }: { data: { label: string; values: number[] }[]; colors: string[]; format: (n: number) => string }) {
  const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
  const top = Math.max(1, ...data.map((d) => sum(d.values)));
  if (!data.length) return <p className="mt-4">More history will show here.</p>;
  return (
    <div className="b-bars">
      {data.map((d) => (
        <div key={d.label} title={`${d.label}: ${d.values.map(format).join(' + ')}`}>
          <small>{format(sum(d.values))}</small>
          <span style={{ height: `${(sum(d.values) / top) * 100}%` }}>
            {d.values.map((v, i) => <i key={i} style={{ flexGrow: v, background: colors[i] }} />)}
          </span>
          <small>{d.label}</small>
        </div>
      ))}
    </div>
  );
}
