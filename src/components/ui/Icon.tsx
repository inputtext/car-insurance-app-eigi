import type { SVGProps } from "react";

export type IconName =
  | "arrow-up-right" | "car-front" | "chart-column" | "check" | "download"
  | "info" | "moon" | "refresh-ccw" | "shield-check" | "sparkles" | "sun" | "x";

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}

export function Icon({ name, size = 18, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {name === "arrow-up-right" && <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>}
      {name === "car-front" && <><path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" /><path d="M3 11h18v8H3z" /><path d="M6 15h.01M18 15h.01M7 19v2m10-2v2M5 11l-2 2v2h2m14-4 2 2v2h-2" /></>}
      {name === "chart-column" && <><path d="M3 3v18h18" /><path d="M8 16V9m4 7V5m4 11v-4m4 4V7" /></>}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "download" && <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>}
      {name === "info" && <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4m0-4h.01" /></>}
      {name === "moon" && <path d="M20.5 14.1A8.5 8.5 0 0 1 9.9 3.5 8.5 8.5 0 1 0 20.5 14.1Z" />}
      {name === "refresh-ccw" && <><path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" /><path d="M21 3v5h-5M21 12a9 9 0 0 1-15.4 6.4L3 16" /><path d="M3 21v-5h5" /></>}
      {name === "shield-check" && <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>}
      {name === "sparkles" && <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>}
      {name === "sun" && <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>}
      {name === "x" && <path d="m18 6-12 12M6 6l12 12" />}
    </svg>
  );
}
