import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

export interface TabOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TabsProps {
  value: string;
  options: TabOption[];
  onValueChange: (value: string) => void;
  ariaLabel: string;
  children: ReactNode;
  tabListClassName?: string;
  className?: string;
}

export function Tabs({ value, options, onValueChange, ariaLabel, children, tabListClassName = "", className = "" }: TabsProps) {
  const id = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const panelId = `tabs-panel-${id}`;
  const selectedTabId = `tabs-tab-${id}-${options[selectedIndex]?.value ?? "selected"}`;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const enabled = options.map((option, optionIndex) => ({ option, optionIndex }))
      .filter(({ option }) => !option.disabled)
      .map(({ optionIndex }) => optionIndex);

    if (enabled.length === 0) return;
    const current = enabled.indexOf(index);
    let nextIndex: number | undefined;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = enabled[(current + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = enabled[(current - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") nextIndex = enabled[0];
    else if (event.key === "End") nextIndex = enabled[enabled.length - 1];

    if (nextIndex !== undefined) {
      event.preventDefault();
      tabRefs.current[nextIndex]?.focus();
      onValueChange(options[nextIndex].value);
    }
  }

  return (
    <div className={["ui-tabs", className].filter(Boolean).join(" ")}>
      <div className={["ui-tabs__list", tabListClassName].filter(Boolean).join(" ")} role="tablist" aria-label={ariaLabel}>
        {options.map((option, index) => {
          const active = option.value === value;
          const tabId = `tabs-tab-${id}-${option.value}`;
          return (
            <button
              key={option.value}
              ref={(node) => { tabRefs.current[index] = node; }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={panelId}
              tabIndex={active ? 0 : -1}
              className={active ? "active" : ""}
              disabled={option.disabled}
              onClick={() => onValueChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div className="ui-tabs__panel" id={panelId} role="tabpanel" aria-labelledby={selectedTabId} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
