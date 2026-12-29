import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { Tabs } from "./ui";

type Range = "3m" | "6m" | "1y";

const RANGES: { id: Range; label: string; points: number; unit: string }[] = [
  { id: "3m", label: "3 month", points: 36, unit: "week" },
  { id: "6m", label: "6 month", points: 52, unit: "week" },
  { id: "1y", label: "1 year", points: 72, unit: "week" },
];

/** Deterministic simulated premium series shaped like the original demo chart. */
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
  const rootRef = useRef<HTMLElement>(null);
  const config = RANGES.find((item) => item.id === range)!;
  const data = useMemo(() => series(config.points), [config.points]);
  const min = Math.min(...data) - 18;
  const max = Math.max(...data) + 18;
  const peakIndex = data.indexOf(Math.max(...data));
  const bundledIndex = Math.round((data.length - 1) * 0.42);
  const width = 1200;
  const height = 150;
  const x = (index: number) => (index / (data.length - 1)) * (width - 24) + 12;
  const y = (value: number) => height - 26 - ((value - min) / (max - min)) * (height - 58);
  const active = hover ?? data.length - 1;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 84%", once: true },
      });
      timeline
        .fromTo(".premium-head", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.62, ease: "power3.out" })
        .fromTo(".premium-chart", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.52, ease: "power3.out" }, "-=0.2")
        .fromTo(
          ".premium-tick",
          { scaleY: 0, autoAlpha: 0.2, transformOrigin: "50% 100%" },
          { scaleY: 1, autoAlpha: 1, duration: 0.58, stagger: 0.008, ease: "power2.out" },
          "-=0.05",
        )
        .fromTo(
          ".premium-point",
          { autoAlpha: 0, scale: 0.65, transformOrigin: "center" },
          { autoAlpha: 1, scale: 1, duration: 0.28, stagger: 0.006, ease: "power2.out" },
          "-=0.28",
        );
    }, root);

    return () => { ctx.revert(); };
  }, [range]);

  function labelFor(index: number) {
    if (index === data.length - 1) return `$${data[index]} now`;
    if (index === peakIndex) return `$${data[index]} peak`;
    if (index === bundledIndex) return `$${data[index]} bundled`;
    return null;
  }

  function selectPoint(index: number) {
    setHover(index);
  }

  return (
    <section ref={rootRef} className="premium-strip" aria-label="Simulated premium history">
      <div className="premium-head">
        <div className="premium-title-group">
          <h2>Premium History</h2>
          <span>Illustrative trend · simulated data</span>
        </div>
        <div className="premium-legend" aria-hidden="true">
          <span><i className="legend-ring" /> Before bundle</span>
          <span><i className="legend-dot filled" /> Bundled</span>
          <span className="premium-legend-note">Select a point to inspect</span>
        </div>
      </div>

      <Tabs
        value={range}
        options={RANGES.map((item) => ({ value: item.id, label: item.label }))}
        onValueChange={(next) => {
          setRange(next as Range);
          setHover(null);
        }}
        ariaLabel="Premium history range"
        tabListClassName="premium-ranges"
      >
        <div className="premium-chart" onMouseLeave={() => setHover(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Simulated premiums. Peak $${data[peakIndex]}, current $${data[data.length - 1]}.`}
          >
            {data.map((value, index) => (
              <g key={index}>
                <line
                  x1={x(index)}
                  y1={y(value) + 5}
                  x2={x(index)}
                  y2={height - 8}
                  className={`premium-tick${index === active ? " active" : ""}${index === bundledIndex ? " bundled" : ""}`}
                />
                <rect
                  x={x(index) - width / data.length / 2}
                  y={0}
                  width={width / data.length}
                  height={height}
                  className="premium-hit"
                  onMouseEnter={() => selectPoint(index)}
                  onClick={() => selectPoint(index)}
                />
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  r={index === active ? 5 : 3}
                  className={`premium-point${index === active ? " active" : ""}${index === bundledIndex ? " bundled" : ""}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${config.unit} ${index + 1}: $${value} simulated premium`}
                  aria-pressed={hover === index}
                  onMouseEnter={() => selectPoint(index)}
                  onFocus={() => selectPoint(index)}
                  onClick={() => selectPoint(index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      selectPoint(index);
                    }
                  }}
                />
              </g>
            ))}
          </svg>

          {[peakIndex, bundledIndex, data.length - 1].map((index) => (
            <span
              key={index}
              className={`premium-tag${index === bundledIndex ? " bundled" : ""}${index === data.length - 1 ? " now" : ""}`}
              style={{ left: `${(x(index) / width) * 100}%`, top: `${(y(data[index]) / height) * 100}%` }}
            >
              {labelFor(index)}
            </span>
          ))}

          {hover !== null && (
            <span
              className="premium-tooltip"
              style={{ left: `${(x(hover) / width) * 100}%`, top: `${(y(data[hover]) / height) * 100}%` }}
              role="status"
              aria-live="polite"
            >
              <strong>${data[hover]}</strong> simulated · {config.unit} {hover + 1}
              {hover === peakIndex ? " · peak" : hover === bundledIndex ? " · bundled" : hover === data.length - 1 ? " · now" : ""}
            </span>
          )}
        </div>
      </Tabs>
    </section>
  );
}
