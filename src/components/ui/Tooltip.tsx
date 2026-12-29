import type { ReactNode } from "react";

export interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight tooltip for short, non-interactive hints.
 * The native title remains available as an accessible fallback.
 * Use a dialog/popover primitive for interactive or lengthy content.
 */
export function Tooltip({ content, children, className = "" }: TooltipProps) {
  return (
    <span className={["ui-tooltip", className].filter(Boolean).join(" ")} title={content}>
      {children}
      <span className="ui-tooltip__bubble" role="tooltip" aria-hidden="true">
        {content}
      </span>
    </span>
  );
}
