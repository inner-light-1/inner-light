// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type IconProps = { className?: string };

export function DashaIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle className="stroke-primary" cx="12" cy="12" r="8" strokeWidth="1.5" />
      <path className="stroke-primary" d="M12 8v4l3 2" strokeWidth="1.5" />
    </svg>
  );
}
