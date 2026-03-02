import * as React from "react";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function TrendChart({ points }: { points: number[] }) {
  const w = 520;
  const h = 160;
  const pad = 18;

  const max = Math.max(1, ...points);
  const min = Math.min(0, ...points);

  const toX = (i: number) => pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
  const toY = (v: number) => {
    const t = (v - min) / (max - min || 1);
    return pad + (1 - t) * (h - pad * 2);
  };

  const d = points
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(2)} ${toY(v).toFixed(2)}`)
    .join(" ");

  const area = `${d} L ${toX(points.length - 1).toFixed(2)} ${(h - pad).toFixed(
    2
  )} L ${toX(0).toFixed(2)} ${(h - pad).toFixed(2)} Z`;

  const gid = "trendGrad";

  return (
    <div className="rounded-2xl border bg-card/70 p-4 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="mb-3">
        <div className="text-sm font-semibold">Attendance trend</div>
        <div className="text-xs text-muted-foreground">Last 7 days (Present count)</div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.28" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* grid */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1={pad}
            x2={w - pad}
            y1={pad + t * (h - pad * 2)}
            y2={pad + t * (h - pad * 2)}
            stroke="hsl(var(--border))"
            strokeOpacity="0.6"
          />
        ))}

        <path d={area} fill={`url(#${gid})`} />
        <path d={d} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" />

        {/* dots */}
        {points.map((v, i) => (
          <circle
            key={i}
            cx={toX(i)}
            cy={toY(v)}
            r={4}
            fill="hsl(var(--background))"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}
