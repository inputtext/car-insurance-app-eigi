import { useMemo, useState } from "react";

type Range = "3m" | "6m" | "1y";
const RANGES: { id: Range; label: string; points: number; unit: string }[] = [
  { id: "3m", label: "3 month", points: 36, unit: "week" },
  { id: "6m", label: "6 month", points: 52, unit: "week" },
  { id: "1y", label: "1 year", points: 72, unit: "week" },
];

/** Deterministic simulated premium series shaped like the reference. */
function series(points: number): number[] {
  return Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    const wave =
      Math.sin(t * 22) * 14 +
      Math.sin(t * 47 + 1.3) * 8 +
      Math.sin(t * 9 + 0.5) * 18;
    const trend = 662 - t * 56;
    const peakBoost = Math.exp(-Math.pow((t - 0.18) / 0.05, 2)) * 34;
    const bundleDip = Math.exp(-Math.pow((t - 0.42) / 0.045, 2)) * -26;
    return Math.round(trend + wave + peakBoost + bundleDip);
  });
}

export function PremiumHistory() {
  const [range, setRange] = useState<Range>("1y");
  const [hover, setHover] = useState<number | null>(null);
  const config = RANGES.find((r) => r.id === range)!;
  const data = useMemo(() => series(config.points), [config.points]);
  const min = Math.min(...data) - 18;
  const max = Math.max(...data) + 18;
  const peakIndex = data.indexOf(Math.max(...data));
  const bundledIndex = Math.round((data.length - 1) * 0.42);
  const W = 1200;
  const H = 150;
  const x = (i: number) => (i / (data.length - 1)) * (W - 24) + 12;
  const y = (v: number) => H - 26 - ((v - min) / (max - min)) * (H - 58);
  const active = hover ?? data.length - 1;

  function labelFor(i: number) {
    if (i === data.length - 1) return `₹${(data[i]*18).toLocaleString("en-IN")} now`;
    if (i === peakIndex) return `₹${(data[i]*18).toLocaleString("en-IN")} peak`;
    if (i === bundledIndex) return `₹${(data[i]*18).toLocaleString("en-IN")} bundled`;
    return null;
  }

  return (
    <div className="premium-strip" aria-label="Simulated premium history">
      <div className="premium-head">
        <h2>Premium History</h2>
        <div className="premium-legend" aria-hidden="true">
          <span><i className="legend-ring" /> Before bundle</span>
          <span><i className="legend-dot filled" /> Bundled</span>
          <span className="premium-legend-note">One line · 3 days</span>
        </div>
        <div className="premium-ranges" role="tablist" aria-label="History range">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={range === r.id}
              className={range === r.id ? "active" : ""}
              onClick={() => { setRange(r.id); setHover(null); }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="premium-chart" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
          aria-label={`Simulated premium, peak ₹${(data[peakIndex]*18).toLocaleString("en-IN")}, now ₹${(data[data.length-1]*18).toLocaleString("en-IN")}`}>
          {data.map((v, i) => (
            <g key={i}>
              <line
                x1={x(i)} y1={y(v) + 5} x2={x(i)} y2={H - 8}
                className={`premium-tick premium-reveal${i === active ? " active" : ""}${i === bundledIndex ? " bundled" : ""}`}
                style={{ animationDelay: `${i * 16}ms` }}
              />
              <rect
                x={x(i) - W / data.length / 2} y={0} width={W / data.length} height={H}
                className="premium-hit"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover(i)}
              />
              <circle
                cx={x(i)} cy={y(v)} r={i === active ? 5 : 3}
                className={`premium-point premium-reveal-dot${i === active ? " active" : ""}${i === bundledIndex ? " bundled" : ""}`}
                style={{ animationDelay: `${i * 16}ms` }}
                tabIndex={0}
                role="button"
                aria-label={`${config.unit} ${i + 1}: ₹${(v*18).toLocaleString("en-IN")} simulated premium`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onClick={() => setHover(i)}
              />
            </g>
          ))}
        </svg>

        {[peakIndex, bundledIndex, data.length - 1].map((i) => (
          <span
            key={i}
            className={`premium-tag${i === bundledIndex ? " bundled" : ""}${i === data.length - 1 ? " now" : ""}`}
            style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(data[i]) / H) * 100}%` }}
          >
            {labelFor(i)}
          </span>
        ))}

        {hover !== null && (
          <span
            className="premium-tooltip"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(data[hover]) / H) * 100}%` }}
            role="status"
          >
            <strong>₹{(data[hover]*18).toLocaleString("en-IN")}</strong> simulated · {config.unit} {hover + 1}
            {hover === peakIndex ? " · peak" : hover === bundledIndex ? " · bundled" : hover === data.length - 1 ? " · now" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
