// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ContentDiagram } from "@/features/content/components/ContentDiagram";

/** Static Western wheel segment: outer sign ring, inner house spokes, sample planets. */
export function ChartWheelDiagram() {
  const cx = 100;
  const cy = 100;
  const outer = 88;
  const mid = 62;
  const inner = 28;

  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    return {
      x1: cx + Math.cos(a) * inner,
      y1: cy + Math.sin(a) * inner,
      x2: cx + Math.cos(a) * outer,
      y2: cy + Math.sin(a) * outer,
    };
  });

  const signs = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];

  return (
    <ContentDiagram title="Natal chart wheel">
      <svg
        viewBox="0 0 200 200"
        className="h-auto w-full"
        role="img"
        aria-label="Western natal chart wheel with twelve signs"
      >
        <circle
          cx={cx}
          cy={cy}
          r={outer}
          fill="none"
          className="stroke-outline-variant"
          strokeWidth="2"
        />
        <circle cx={cx} cy={cy} r={mid} fill="none" className="stroke-primary" strokeWidth="1.5" />
        <circle
          cx={cx}
          cy={cy}
          r={inner}
          fill="none"
          className="stroke-outline-variant"
          strokeWidth="1.25"
        />
        {spokes.map((spoke, i) => (
          <line
            key={i}
            x1={spoke.x1}
            y1={spoke.y1}
            x2={spoke.x2}
            y2={spoke.y2}
            className="stroke-outline-variant"
            strokeWidth="1"
          />
        ))}
        {signs.map((sign, i) => {
          const a = ((i * 30 + 15 - 90) * Math.PI) / 180;
          const r = (outer + mid) / 2;
          return (
            <text
              key={sign}
              x={cx + Math.cos(a) * r}
              y={cy + Math.sin(a) * r}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-on-surface"
              style={{ fontSize: 9, fontFamily: "ui-monospace, monospace" }}
            >
              {sign}
            </text>
          );
        })}
        <circle cx={cx + 18} cy={cy - 36} r="4" className="fill-primary" />
        <text
          x={cx + 18}
          y={cy - 46}
          textAnchor="middle"
          className="fill-primary"
          style={{ fontSize: 8, fontFamily: "ui-monospace, monospace" }}
        >
          ☉
        </text>
        <circle cx={cx - 22} cy={cy + 20} r="3.5" className="fill-secondary" />
        <text
          x={cx - 22}
          y={cy + 10}
          textAnchor="middle"
          className="fill-secondary"
          style={{ fontSize: 8, fontFamily: "ui-monospace, monospace" }}
        >
          ☽
        </text>
      </svg>
    </ContentDiagram>
  );
}
