// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ChartSystem } from "@/shared/api/types";

export type BirthChartVariant =
  | "birth-chart"
  | "western-natal"
  | "navamsha"
  | "moon-sign"
  | "sun-sign"
  | "ascendant";

export type FocusedChartVariant = "moon-sign" | "sun-sign" | "ascendant";

export function isFocusedChartVariant(variant: BirthChartVariant): variant is FocusedChartVariant {
  return variant === "moon-sign" || variant === "sun-sign" || variant === "ascendant";
}

export function isDedicatedChartLanding(variant: BirthChartVariant): boolean {
  return variant !== "birth-chart";
}

export function chartRequestSystem(variant: BirthChartVariant): ChartSystem {
  if (variant === "navamsha") return "vedic";
  return "both";
}

export function defaultChartViewSystem(
  variant: BirthChartVariant,
  fallback: ChartSystem,
): ChartSystem {
  if (variant === "navamsha" || variant === "moon-sign" || variant === "ascendant") return "vedic";
  if (variant === "sun-sign" || variant === "western-natal") return "western";
  return fallback;
}

export function hideChartDasha(variant: BirthChartVariant): boolean {
  return variant === "navamsha" || isFocusedChartVariant(variant);
}
