// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type LazyAdFrameProps = {
  /** Reserved creative box size (fixed so the slot cannot cause CLS). */
  width: number;
  height: number;
  /** Extra class on the sized frame (e.g. full-width leaderboard). */
  frameClassName?: string;
  frameStyle?: CSSProperties;
  label: string;
  slotId: string;
  children?: ReactNode;
};

/**
 * Reserves a fixed-height ad surface immediately, then mounts the creative
 * only when the slot nears the viewport (below-the-fold lazy load).
 */
export function LazyAdFrame({
  width,
  height,
  frameClassName,
  frameStyle,
  label,
  slotId,
  children,
}: LazyAdFrameProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || active) return;
    if (typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div className="flex w-full justify-center" data-ad-slot={slotId} ref={rootRef}>
      <div
        className={frameClassName}
        style={{
          ...frameStyle,
          width: frameStyle?.width ?? width,
          height,
          minHeight: height,
        }}
      >
        <aside
          aria-label={label}
          className="flex h-full w-full items-center justify-center border border-outline-variant bg-surface-container-low text-label-sm text-on-surface-variant"
          style={{ height, minHeight: height }}
        >
          {active ? (children ?? label) : null}
        </aside>
      </div>
    </div>
  );
}
