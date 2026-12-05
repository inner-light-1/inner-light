// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TermLabel } from "@/shared/components/TermLabel";

import { AstroIcon } from "@/features/chart/components/AstroIcon";

export function DashaLord({ lord }: { lord: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <AstroIcon kind="planet" value={lord} size="sm" />
      <TermLabel type="planet" value={lord} />
    </span>
  );
}

export function statusClass(status: "passed" | "current" | "upcoming"): string {
  if (status === "current") {
    return "bg-primary px-2 py-0.5 font-mono text-label-sm uppercase text-on-primary";
  }
  if (status === "passed") {
    return "bg-surface-container-high px-2 py-0.5 font-mono text-label-sm uppercase text-on-surface-variant";
  }
  return "bg-surface-container px-2 py-0.5 font-mono text-label-sm uppercase text-on-surface-variant";
}

export function statusLabel(status: "passed" | "current" | "upcoming"): string {
  if (status === "current") return "Current";
  if (status === "passed") return "Passed";
  return "Upcoming";
}
