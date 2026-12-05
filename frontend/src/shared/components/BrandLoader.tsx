// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type BrandLoaderProps = {
  size?: "inline" | "block";
  label?: string;
};

/**
 * Pure CSS + inline SVG brand mark. Terracotta #994522.
 * Inline: 20px. Block: 64px. Static when prefers-reduced-motion.
 */
export function BrandLoader({ size = "inline", label = "Loading" }: BrandLoaderProps) {
  const px = size === "block" ? 64 : 20;
  const className =
    size === "block"
      ? "inline-flex flex-col items-center justify-center gap-2 text-primary"
      : "inline-flex items-center justify-center text-primary";

  return (
    <span className={className} role="status" aria-live="polite" aria-label={label}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden
        className="motion-safe:animate-[brand-pulse_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
      >
        <circle cx="32" cy="32" r="8" fill="#994522" />
        <g stroke="#994522" strokeWidth="2.5" strokeLinecap="round">
          <path d="M32 6v10" />
          <path d="M32 48v10" />
          <path d="M6 32h10" />
          <path d="M48 32h10" />
          <path d="M14 14l7 7" />
          <path d="M43 43l7 7" />
          <path d="M50 14l-7 7" />
          <path d="M21 43l-7 7" />
        </g>
        <path
          d="M32 22c-4 4-8 6-10 10 4-1 7 1 10 4 3-3 6-5 10-4-2-4-6-6-10-10z"
          fill="#994522"
          fillOpacity="0.35"
        />
      </svg>
      {size === "block" ? (
        <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
          {label}
        </span>
      ) : null}
    </span>
  );
}
