import { useId, type ReactNode } from "react";

export interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight tooltip for short, non-interactive hints.
 * It is keyboard-focusable and exposes its description to assistive technology.
 * Use a dialog/popover primitive for interactive or lengthy content.
 */
export function Tooltip({ content, children, className = "" }: TooltipProps) {
  const tooltipId = useId();

  return (
    <span
      className={["ui-tooltip", className].filter(Boolean).join(" ")}
      tabIndex={0}
      aria-describedby={tooltipId}
      title={content}
    >
      <span className="ui-tooltip__trigger">{children}</span>
      <span className="ui-tooltip__bubble" id={tooltipId} role="tooltip">
        {content}
      </span>
    </span>
  );
}
