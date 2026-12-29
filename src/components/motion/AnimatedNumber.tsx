import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/** Small, reusable GSAP count-up for dashboard-style metrics. */
export function AnimatedNumber({
  value,
  duration = 0.85,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: AnimatedNumberProps) {
  const target = Number.isFinite(value) ? value : 0;
  const [display, setDisplay] = useState(0);
  const animated = useRef({ value: 0 });

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animated.current.value = target;
      setDisplay(target);
      return;
    }

    const tween = gsap.to(animated.current, {
      value: target,
      duration,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => setDisplay(animated.current.value),
    });

    return () => { tween.kill(); };
  }, [target, duration]);

  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(display);

  return (
    <span className={className} aria-label={`${prefix}${formatted}${suffix}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
}
