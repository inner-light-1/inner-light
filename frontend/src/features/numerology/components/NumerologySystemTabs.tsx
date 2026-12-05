// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import type { NumerologySystem } from "@/shared/api/types";

const OPTIONS: { value: NumerologySystem; label: string }[] = [
  { value: "pythagorean", label: "Pythagorean" },
  { value: "chaldean", label: "Chaldean" },
];

type NumerologySystemTabsProps = {
  value: NumerologySystem;
  disabled?: boolean;
  onChange: (system: NumerologySystem) => void;
};

export function NumerologySystemTabs({ value, disabled, onChange }: NumerologySystemTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Letter system"
      className="flex w-full gap-1 overflow-x-auto bg-surface-container-high p-1 md:w-auto"
    >
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={
              active
                ? "shrink-0 bg-surface-container-lowest px-4 py-2 text-label-sm text-primary disabled:opacity-50"
                : "shrink-0 px-4 py-2 text-label-sm text-on-surface-variant hover:text-on-surface disabled:opacity-50"
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
