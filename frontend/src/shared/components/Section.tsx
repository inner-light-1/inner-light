// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  title?: string;
  titleAs?: "h2" | "h3" | "h4";
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Editorial section block: optional heading, short lead, then body. */
export function Section({
  id,
  title,
  titleAs: TitleTag = "h2",
  lead,
  children,
  className = "",
}: SectionProps) {
  return (
    <section id={id} className={`scroll-mt-header-offset ${className}`.trim()}>
      {title ? (
        <TitleTag className="font-serif text-headline-md text-on-surface">{title}</TitleTag>
      ) : null}
      {lead ? (
        <div className="mt-3 max-w-[68ch] text-body-md leading-relaxed text-on-surface-variant">{lead}</div>
      ) : null}
      <div className={title || lead ? "mt-4" : undefined}>{children}</div>
    </section>
  );
}