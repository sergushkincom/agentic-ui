"use client";

import type { ReactNode } from "react";

/** Scenario switch for the demos. Radio group semantics, arrow keys move between options. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  /** Null leaves the group with nothing selected yet, and the first option in the tab order. */
  value: T | null;
  onChange: (v: T) => void;
}) {
  const checkedIndex = options.findIndex((o) => o.value === value);

  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-[var(--radius-md)] bg-[var(--surface-2)] p-0.5">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={checkedIndex === -1 ? (i === 0 ? 0 : -1) : on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = options[(i + step + options.length) % options.length];
              onChange(next.value);
              const group = e.currentTarget.parentElement;
              requestAnimationFrame(() => (group?.querySelector('[aria-checked="true"]') as HTMLElement | null)?.focus());
            }}
            className={`h-8 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${on ? "bg-[var(--surface)] text-[var(--fg)]" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
