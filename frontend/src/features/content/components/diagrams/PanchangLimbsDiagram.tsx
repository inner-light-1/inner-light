// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ContentDiagram } from "@/features/content/components/ContentDiagram";

const LIMBS = [
  { label: "Tithi", hint: "Lunar day" },
  { label: "Vara", hint: "Weekday" },
  { label: "Nakshatra", hint: "Moon mansion" },
  { label: "Yoga", hint: "Sun–Moon" },
  { label: "Karana", hint: "Half-tithi" },
] as const;

/** Static five-limb Panchang diagram. */
export function PanchangLimbsDiagram() {
  return (
    <ContentDiagram title="Five limbs of Panchang">
      <svg
        viewBox="0 0 320 140"
        className="h-auto w-full"
        role="img"
        aria-label="Five limbs of Panchang: Tithi, Vara, Nakshatra, Yoga, Karana"
      >
        <rect
          x="8"
          y="20"
          width="304"
          height="100"
          rx="0"
          fill="none"
          className="stroke-outline-variant"
          strokeWidth="2"
        />
        {LIMBS.map((limb, i) => {
          const x = 20 + i * 60;
          return (
            <g key={limb.label}>
              {i > 0 ? (
                <line
                  x1={x - 8}
                  y1="40"
                  x2={x - 8}
                  y2="110"
                  className="stroke-outline-variant"
                  strokeWidth="1"
                />
              ) : null}
              <circle cx={x + 22} cy="52" r="14" fill="none" className="stroke-primary" strokeWidth="1.75" />
              <text
                x={x + 22}
                y="56"
                textAnchor="middle"
                className="fill-primary"
                style={{ fontSize: 11, fontFamily: "ui-monospace, monospace" }}
              >
                {i + 1}
              </text>
              <text
                x={x + 22}
                y="82"
                textAnchor="middle"
                className="fill-on-surface"
                style={{ fontSize: 10, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
              >
                {limb.label}
              </text>
              <text
                x={x + 22}
                y="98"
                textAnchor="middle"
                className="fill-on-surface-variant"
                style={{ fontSize: 8, fontFamily: "ui-monospace, monospace" }}
              >
                {limb.hint}
              </text>
            </g>
          );
        })}
      </svg>
    </ContentDiagram>
  );
}
