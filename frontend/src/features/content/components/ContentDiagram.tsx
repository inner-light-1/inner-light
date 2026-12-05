// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type ContentDiagramProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

/**
 * On-brand inline SVG diagram shell for Learn / calculator explainers.
 * Pass static SVG children — no animation, no external images.
 */
export function ContentDiagram({ title, children, className = "" }: ContentDiagramProps) {
  return (
    <figure
      className={`max-w-3xl border border-outline-variant bg-surface-container-lowest p-4 sm:p-6 ${className}`}
    >
      <figcaption className="mb-4 font-mono text-label-sm uppercase tracking-wider text-secondary">
        {title}
      </figcaption>
      <div className="mx-auto w-full max-w-md text-primary">{children}</div>
    </figure>
  );
}
