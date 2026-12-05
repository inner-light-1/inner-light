// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import type { ChartStyle } from "./ChartRenderer.types";

const OPTIONS: { value: ChartStyle; label: string; hint: string }[] = [
  { value: "north", label: "North", hint: "Diamond" },
  { value: "south", label: "South", hint: "Box" },
  { value: "east", label: "East", hint: "Solar" },
];

type ChartStyleSelectorProps = {
  value: ChartStyle;
  onChange: (style: ChartStyle) => void;
  disabled?: boolean;
};

export function ChartStyleSelector({ value, onChange, disabled = false }: ChartStyleSelectorProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-1 bg-surface-container-lowest px-2 py-1 ${
        disabled ? "pointer-events-none opacity-40" : ""
      }`}
    >
      <span className="hidden px-1 font-mono text-label-sm uppercase text-secondary sm:inline">
        Chart style
      </span>
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={
              active
                ? "bg-primary-container px-3 py-1 text-label-sm text-on-primary-container"
                : "px-3 py-1 text-label-sm text-on-surface-variant hover:bg-surface-container"
            }
          >
            {option.label}
            <span className="ml-1 opacity-80">({option.hint})</span>
          </button>
        );
      })}
    </div>
  );
}
