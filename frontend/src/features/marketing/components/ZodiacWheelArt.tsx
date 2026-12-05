// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Quiet inline SVG zodiac wheel for the home hero. */
export function ZodiacWheelArt() {
  return (
    <svg
      viewBox="0 0 320 320"
      className="pointer-events-none absolute -right-6 top-4 h-56 w-56 text-primary/25 motion-safe:animate-[zodiac-spin_80s_linear_infinite] motion-reduce:animate-none sm:h-72 sm:w-72 lg:-right-4 lg:top-0"
      aria-hidden
      fill="none"
    >
      <circle cx="160" cy="160" r="140" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="160" cy="160" r="110" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
      <circle cx="160" cy="160" r="40" stroke="currentColor" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index * 30 * Math.PI) / 180;
        const x1 = 160 + Math.cos(angle) * 48;
        const y1 = 160 + Math.sin(angle) * 48;
        const x2 = 160 + Math.cos(angle) * 136;
        const y2 = 160 + Math.sin(angle) * 136;
        return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1" />;
      })}
    </svg>
  );
}
