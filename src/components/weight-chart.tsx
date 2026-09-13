"use client";

export function WeightChart({
  points,
}: {
  points: { date: string; weightKg: number }[];
}) {
  if (points.length < 2) {
    return (
      <p className="py-10 text-center text-sm text-muted">
        Log at least two weekly weigh-ins to see your trend line.
      </p>
    );
  }

  const width = 640;
  const height = 220;
  const pad = 28;
  const min = Math.min(...points.map((p) => p.weightKg));
  const max = Math.max(...points.map((p) => p.weightKg));
  const span = Math.max(max - min, 1);
  const coords = points.map((p, i) => {
    const x = pad + (i / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((p.weightKg - min) / span) * (height - pad * 2);
    return { x, y, ...p };
  });
  const d = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="Weight progress chart">
      <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#2a3136" />
      <line x1={pad} y1={pad} x2={pad} y2={height - pad} stroke="#2a3136" />
      <path d={d} fill="none" stroke="#c6f135" strokeWidth="3" strokeLinecap="round" />
      {coords.map((c) => (
        <g key={c.date}>
          <circle cx={c.x} cy={c.y} r="4" fill="#c6f135" />
          <text x={c.x} y={height - 8} textAnchor="middle" fill="#9aa3a0" fontSize="10">
            {c.date.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  );
}
