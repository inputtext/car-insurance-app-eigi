import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

gsap.ticker.lagSmoothing(0);
import type { VehicleDetails } from "../types/quote";

/**
 * Landing hero in the warm "coverage score" style: side cards + a big gauge.
 * The score is illustrative and reacts live to the form below — comprehensive
 * cover and add-ons raise it, third-party-only keeps it basic. It is not a
 * real insurer rating; every quote in this demo is Simulated.
 */

export function coverageScore(vehicle: VehicleDetails): number {
  const base = vehicle.coverType === "comprehensive" ? 74 : 38;
  const perAddOn = vehicle.coverType === "comprehensive" ? 4 : 2;
  return Math.min(98, base + vehicle.addOns.length * perAddOn);
}


/** GSAP count-up like the reference loading sequence; re-animates on change. */
function useAnimatedScore(target: number): [number, React.MutableRefObject<{ v: number }>, (v: number) => void] {
  const [display, setDisplay] = useState(0);
  const objRef = useRef({ v: 0 });
  const prevTargetRef = useRef(target);
  useEffect(() => {
    if (prevTargetRef.current === target) return;
    prevTargetRef.current = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      objRef.current.v = target; setDisplay(target); return;
    }
    const tween = gsap.timeline({ overwrite: true })
      .to(objRef.current, {
        v: Math.min(100, target + 2), duration: 0.85, ease: "power2.in",
        onUpdate: () => setDisplay(objRef.current.v),
      })
      .to(objRef.current, {
        v: target, duration: 0.4, ease: "power2.out",
        onUpdate: () => setDisplay(objRef.current.v),
      });
    return () => { tween.kill(); };
  }, [target]);
  return [display, objRef, setDisplay];
}

function scoreLabel(score: number): string {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Balanced";
  return "Basic";
}

function Gauge({ score }: { score: number }) {
  const cx = 180;
  const cy = 188;
  const angleFor = (value: number) => ((210 - value * 2.4) * Math.PI) / 180;
  const point = (value: number, radius: number) => ({
    x: cx + radius * Math.cos(angleFor(value)),
    y: cy - radius * Math.sin(angleFor(value)),
  });
  const needle = point(score, 116);
  const needleBase = point(score, 62);

  return (
    <svg className="gauge" viewBox="0 0 360 232" role="img" aria-label={`Coverage score ${score} out of 100`}>
      {Array.from({ length: 91 }, (_, i) => {
        const value = (i / 90) * 100;
        const major = i % 9 === 0;
        const inner = point(value, major ? 126 : 134);
        const outer = point(value, 148);
        const active = value <= score;
        return (
          <line
            key={i}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            className={`gauge-tick${major ? " major" : ""}${active ? " active" : ""}${value >= 82 ? " hot" : ""}`}
          />
        );
      })}
      {[0, 20, 40, 60, 80, 100].map((value) => {
        const p = point(value, 108);
        return (
          <text key={value} x={p.x} y={p.y + 4} className="gauge-label" textAnchor="middle">
            {value}
          </text>
        );
      })}
      <line x1={needleBase.x} y1={needleBase.y} x2={needle.x} y2={needle.y} className="gauge-needle" />
      <circle cx={needle.x} cy={needle.y} r="4.5" className="gauge-needle-dot" />
    </svg>
  );
}

function Sparkline({ variant }: { variant: "wave" | "bars" | "dots" }) {
  if (variant === "bars") {
    return (
      <svg className="spark" viewBox="0 0 180 34" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => {
          const h = 6 + Math.abs(Math.sin(i * 1.7)) * 24;
          return <line key={i} x1={4 + i * 6.8} y1={32} x2={4 + i * 6.8} y2={32 - h} className="spark-bar" />;
        })}
      </svg>
    );
  }
  if (variant === "dots") {
    return (
      <svg className="spark" viewBox="0 0 180 34" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <circle
            key={i}
            cx={4 + (i % 17) * 10.4}
            cy={i < 17 ? 10 : 25}
            r={i % 5 === 0 ? 2.6 : 1.6}
            className={i % 5 === 0 ? "spark-dot hot" : "spark-dot"}
          />
        ))}
      </svg>
    );
  }
  return (
    <svg className="spark" viewBox="0 0 180 34" aria-hidden="true">
      <polyline
        points="2,24 18,14 30,22 44,10 58,18 74,12 92,20 112,16 132,22 152,18 172,14 178,16"
        className="spark-line"
      />
      <circle cx="178" cy="16" r="3" className="spark-dot hot" />
    </svg>
  );
}

interface LandingHeroProps {
  vehicle: VehicleDetails;
}

export function LandingHero({ vehicle }: LandingHeroProps) {
  const score = coverageScore(vehicle);
  const [animatedScore, scoreObj, setAnimatedFromGsap] = useAnimatedScore(score);
  const rootRef = useRef<HTMLElement>(null);
  const introStartedRef = useRef(false);
  const gaps = 4 - vehicle.addOns.length;
  const coverLabel = vehicle.coverType === "comprehensive" ? "Comprehensive" : "Third-party";
  const fuelLabel = vehicle.fuelType.charAt(0).toUpperCase() + vehicle.fuelType.slice(1);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || introStartedRef.current) return;
    introStartedRef.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scoreObj.current.v = score;
      return;
    }
    const ctx = gsap.context(() => {
      // Sequence matched to the reference video: title + glow first, score
      // counts up while ticks light and the journey line draws, THEN the
      // side cards fade in. Mostly opacity — no blur, no big travel.
      const tl = gsap.timeline({ defaults: { ease: "power2.out", force3D: true } });
      tl.fromTo(root, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0)
        .fromTo(".topbar", { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.1)
        .fromTo(".landing-center h1, .landing-sub",
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.08 }, 0.12)
        .fromTo(".gauge-wrap", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 0.3)
        .fromTo(".gauge-label, .gauge-score", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.06 }, 0.45)
        .to(scoreObj.current, {
          v: Math.min(100, score + 2), duration: 1.45, ease: "power2.in",
          onUpdate: () => setAnimatedFromGsap(scoreObj.current.v),
        }, 0.42)
        .to(scoreObj.current, {
          v: score, duration: 0.45, ease: "power2.out",
          onUpdate: () => setAnimatedFromGsap(scoreObj.current.v),
        }, 1.87)
        .fromTo(".journey-head", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 0.55)
        .fromTo(".journey-line", { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 1.5, ease: "power2.inOut" }, 0.75)
        .fromTo(".hero-card",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.11 }, 1.55)
        .fromTo(".spark-bar", { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.01 }, 1.95)
        .fromTo(".spark-dot", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.012 }, 2.0)
        .fromTo(".landing-stats > div", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07 }, 1.85)
        .fromTo(".landing-cta", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.65 }, 2.05)
        .fromTo(".journey-labels span", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.55, stagger: 0.09 }, 2.0);
      const line = root.querySelector<SVGPolylineElement>(".spark-line");
      if (line) {
        const len = line.getTotalLength();
        gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut", delay: 1.95 });
      }
    }, root);
    // No revert: React StrictMode re-runs effects in dev, and reverting
    // replayed the whole intro (gauge swept twice). The finite timeline
    // is left to finish exactly once.
    void ctx;
    // Intro timeline runs once on mount; score changes animate separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  return (
    <section ref={rootRef} className="landing" aria-label="Coverage overview">
      <div className="landing-grid">
        <div className="landing-col">
          <article className="hero-card hero-card-gradient">
            <div className="hero-card-top">
              <span>Auto</span>
              <span className="hero-card-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="hero-card-big">
              {vehicle.year}
              <small>{fuelLabel}</small>
            </div>
            <Sparkline variant="wave" />
            <div className="hero-card-foot">
              <span>{vehicle.vehicleModel || "Your car"}</span>
              <span>{vehicle.addOns.length}/4 add-ons</span>
            </div>
          </article>

          <article className="hero-card">
            <div className="hero-card-top">
              <span>City</span>
              <span className="hero-card-arrow dark" aria-hidden="true">↗</span>
            </div>
            <div className="hero-card-big">{vehicle.city || "—"}</div>
            <Sparkline variant="bars" />
            <div className="hero-card-foot">
              <span>Registration city</span>
              <span>Simulated</span>
            </div>
          </article>
        </div>

        <div className="landing-center">
          <h1>Coverage Score</h1>
          <p className="landing-sub">
            {vehicle.vehicleModel || "Your car"} · {coverLabel.toLowerCase()} cover · updated live
          </p>
          <div className="gauge-wrap">
            <Gauge score={animatedScore} />
            <div className="gauge-score">
              <span className="gauge-score-label">{scoreLabel(score)}</span>
              <strong>{Math.round(animatedScore)}</strong>
              <span className="gauge-score-gain">
                {gaps > 0 ? `+${100 - score} pts to gain · ${gaps} gap${gaps === 1 ? "" : "s"}` : "Fully loaded cover"}
              </span>
            </div>
          </div>
          <div className="landing-stats">
            <div>
              <span>Cover type</span>
              <strong>{coverLabel}</strong>
            </div>
            <div>
              <span>Providers</span>
              <strong>3 simulated</strong>
            </div>
            <div>
              <span>Next step</span>
              <strong>Enter details ↓</strong>
            </div>
          </div>
          <a className="landing-cta" href="#entry">
            Enter your car details <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="landing-col">
          <article className="hero-card">
            <div className="hero-card-top">
              <span>Cover</span>
              <span className="hero-card-arrow dark" aria-hidden="true">↗</span>
            </div>
            <div className="hero-card-big">
              {vehicle.coverType === "comprehensive" ? "Full" : "Basic"}
              {vehicle.coverType === "third-party" && <span className="gap-pill">Gap</span>}
            </div>
            <Sparkline variant="dots" />
            <div className="hero-card-foot">
              <span>{vehicle.coverType === "comprehensive" ? "Own damage + third-party" : "Third-party liability only"}</span>
              <span>Simulated</span>
            </div>
          </article>

          <article className="hero-card">
            <div className="hero-card-top">
              <span>Quotes</span>
              <span className="hero-card-arrow dark" aria-hidden="true">↗</span>
            </div>
            <div className="hero-card-big">
              3<small> providers</small>
              {gaps > 0 && <span className="gap-pill">{gaps} gaps</span>}
            </div>
            <Sparkline variant="dots" />
            <div className="hero-card-foot">
              <span>Compare premium vs cover</span>
              <span>Day 2–3</span>
            </div>
          </article>
        </div>
      </div>

      <div className="journey-strip" aria-label="Quote journey">
        <div className="journey-head">
          <h2>Quote Journey</h2>
          <div className="journey-legend">
            <span><i className="legend-dot current" /> Day 1 · Entry</span>
            <span><i className="legend-dot" /> Day 2 · Providers</span>
            <span><i className="legend-dot" /> Day 3 · Compare</span>
            <span><i className="legend-dot" /> Day 4 · Verify</span>
          </div>
          <span className="journey-pill">4 days</span>
        </div>
        <svg className="journey-line" viewBox="0 0 1200 92" preserveAspectRatio="none" aria-hidden="true">
          <polyline
            points="0,62 90,48 180,58 270,40 360,54 450,34 540,50 630,30 720,46 810,28 900,42 990,24 1080,38 1200,26"
            className="journey-polyline"
          />
          <circle cx="270" cy="40" r="5" className="journey-node current" />
          <circle cx="630" cy="30" r="4" className="journey-node" />
          <circle cx="990" cy="24" r="4" className="journey-node" />
        </svg>
        <div className="journey-labels">
          <span>Enter once</span>
          <span>3 mock providers</span>
          <span>Spot less cover</span>
          <span>Tests + timeout</span>
        </div>
      </div>
    </section>
  );
}
