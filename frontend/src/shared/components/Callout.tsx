// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type CalloutVariant = "info" | "note" | "tip";

type CalloutProps = {
  title?: string;
  variant?: CalloutVariant;
  children: ReactNode;
  className?: string;
};

const variantClass: Record<CalloutVariant, string> = {
  info: "border-outline-variant bg-surface-container-low",
  note: "border-outline bg-surface-container",
  tip: "border-primary/30 bg-primary/5",
};

/** Short aside for definitions, caveats, or reading tips — not for tabular data. */
export function Callout({ title, variant = "info", children, className = "" }: CalloutProps) {
  return (
    <aside
      className={`rounded-xl border px-4 py-3 text-body-md leading-relaxed text-on-surface-variant ${variantClass[variant]} ${className}`.trim()}
    >
      {title ? <p className="mb-1 font-mono text-label-sm uppercase text-on-surface">{title}</p> : null}
      {children}
    </aside>
  );
}