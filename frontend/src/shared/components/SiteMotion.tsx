// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REVEAL_SELECTOR = [
  "main section",
  "main .il-card",
  "main .sign-card",
  "main article",
  "main details",
].join(",");

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Progressive enhancement only. SSR/HTML stays fully visible; after mount we
 * reveal below-the-fold blocks and polish the sticky header. Crawlers and
 * no-JS visitors never see hidden content.
 */
export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const header = document.querySelector("header.site-header");
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    if (typeof IntersectionObserver === "undefined") return undefined;

    const root = document.body;
    root.classList.add("js-reveal");

    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    const viewport = window.innerHeight || 0;
    let stagger = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const aboveFold = rect.top < viewport * 0.92;
      if (aboveFold) {
        node.classList.add("is-inview");
        continue;
      }
      node.classList.add("reveal-ready");
      node.style.setProperty("--reveal-delay", `${Math.min(stagger, 4) * 45}ms`);
      stagger += 1;
      observer.observe(node);
    }

    return () => {
      observer.disconnect();
      root.classList.remove("js-reveal");
      for (const node of nodes) {
        node.classList.remove("reveal-ready", "is-inview");
        node.style.removeProperty("--reveal-delay");
      }
    };
  }, [pathname]);

  return null;
}
