// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import type { ChartSystem } from "@/shared/api/types";

const OPTIONS: { value: ChartSystem; label: string }[] = [
  { value: "vedic", label: "Vedic" },
  { value: "western", label: "Western" },
  { value: "both", label: "Both" },
];

type SystemTabsProps = {
  value: ChartSystem;
  onChange: (system: ChartSystem) => void;
};

export function SystemTabs({ value, onChange }: SystemTabsProps) {
  return (
    <div className="flex w-full gap-1 overflow-x-auto bg-surface-container-high p-1 md:w-auto">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={
              active
                ? "shrink-0 bg-surface-container-lowest px-4 py-2 text-label-sm text-primary"
                : "shrink-0 px-4 py-2 text-label-sm text-on-surface-variant hover:text-on-surface"
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
