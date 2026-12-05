// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect } from "react";

type TocHighlightProps = {
  /** Root selector for contents links, for example aside .toc a */
  rootSelector?: string;
};

/** Highlights the TOC link for the section nearest the viewport. */
export function TocHighlight({ rootSelector = ".toc a" }: TocHighlightProps) {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(rootSelector));
    if (links.length === 0) return;

    const sections = links
      .map((link) => {
        const id = link.getAttribute("href")?.replace(/^#/, "");
        return id ? document.getElementById(id) : null;
      })
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("id");
          for (const link of links) {
            const active = link.getAttribute("href") === `#${id}`;
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [rootSelector]);

  return null;
}
