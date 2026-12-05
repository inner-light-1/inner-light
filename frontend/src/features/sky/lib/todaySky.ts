// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PanchangResult, PlanetaryPositions } from "@/shared/api/types";

export type TodaysSkyState =
  | {
      status: "success";
      date: string;
      positions: PlanetaryPositions;
      panchang: PanchangResult | null;
    }
  | {
      status: "error";
      date: string;
      message: string;
    };
