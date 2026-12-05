// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type DividerProps = {
  /** Optional mono label centered on the hairline (e.g. section archive name). */
  label?: string;
  className?: string;
};

/**
 * Hairline section break. Vertical rhythm comes from the parent stack
 * (`gap-10` / `gap-12` on `<main>`); this component does not add its own my-* margins.
 */
export function Divider({ label, className }: DividerProps) {
  if (!label) {
    return (
      <div
        role="separator"
        className={`h-px w-full bg-outline-variant/60 ${className ?? ""}`}
      />
    );
  }

  return (
    <div
      role="separator"
      aria-label={label}
      className={`flex w-full items-center gap-3 ${className ?? ""}`}
    >
      <span className="h-px flex-1 bg-outline-variant/60" aria-hidden />
      <span className="shrink-0 font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
        {label}
      </span>
      <span className="h-px flex-1 bg-outline-variant/60" aria-hidden />
    </div>
  );
}
