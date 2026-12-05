// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ContentDiagram } from "@/features/content/components/ContentDiagram";

/** Static North-Indian style D1 square: Lagna at top, twelve houses labeled. */
export function KundliD1Diagram() {
  const houses = [
    { n: 1, x: 100, y: 28 },
    { n: 2, x: 155, y: 55 },
    { n: 3, x: 172, y: 100 },
    { n: 4, x: 155, y: 145 },
    { n: 5, x: 100, y: 172 },
    { n: 6, x: 45, y: 145 },
    { n: 7, x: 28, y: 100 },
    { n: 8, x: 45, y: 55 },
    { n: 9, x: 70, y: 70 },
    { n: 10, x: 130, y: 70 },
    { n: 11, x: 130, y: 130 },
    { n: 12, x: 70, y: 130 },
  ];

  return (
    <ContentDiagram title="D1 Kundli layout">
      <svg viewBox="0 0 200 200" className="h-auto w-full" role="img" aria-label="Square D1 Kundli with twelve houses">
        <rect
          x="10"
          y="10"
          width="180"
          height="180"
          fill="none"
          className="stroke-outline-variant"
          strokeWidth="2"
        />
        <line x1="10" y1="10" x2="190" y2="190" className="stroke-outline-variant" strokeWidth="1.5" />
        <line x1="190" y1="10" x2="10" y2="190" className="stroke-outline-variant" strokeWidth="1.5" />
        <line x1="100" y1="10" x2="10" y2="100" className="stroke-primary" strokeWidth="1.25" opacity="0.7" />
        <line x1="100" y1="10" x2="190" y2="100" className="stroke-primary" strokeWidth="1.25" opacity="0.7" />
        <line x1="100" y1="190" x2="10" y2="100" className="stroke-primary" strokeWidth="1.25" opacity="0.7" />
        <line x1="100" y1="190" x2="190" y2="100" className="stroke-primary" strokeWidth="1.25" opacity="0.7" />
        {houses.map((house) => (
          <text
            key={house.n}
            x={house.x}
            y={house.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-on-surface"
            style={{ fontSize: 11, fontFamily: "ui-monospace, monospace" }}
          >
            {house.n}
          </text>
        ))}
        <text
          x="100"
          y="100"
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-primary"
          style={{ fontSize: 10, fontFamily: "ui-monospace, monospace" }}
        >
          Lagna
        </text>
      </svg>
    </ContentDiagram>
  );
}
