// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";
import { getContentRoot } from "@/shared/lib/contentRoot";

export type PromoSurface = "panchang" | "choghadiya";

export type PromoNotice = {
  id: string;
  label: string;
  href: string;
  startDate: string;
  endDate: string;
  surfaces: PromoSurface[];
};

type PromosFile = {
  notices: PromoNotice[];
};

const DATA_PATH = path.join(getContentRoot(), "data", "promos.json");

function loadPromosFile(): PromosFile {
  try {
    if (!fs.existsSync(DATA_PATH)) return { notices: [] };
    const raw = JSON.parse(fs.readFileSync(DATA_PATH, "utf8")) as PromosFile;
    if (!raw || !Array.isArray(raw.notices)) return { notices: [] };
    return {
      notices: raw.notices.filter(
        (row) =>
          row &&
          typeof row.id === "string" &&
          typeof row.label === "string" &&
          typeof row.href === "string" &&
          typeof row.startDate === "string" &&
          typeof row.endDate === "string" &&
          Array.isArray(row.surfaces),
      ),
    };
  } catch {
    return { notices: [] };
  }
}

/** Active promo notices for a civil UTC date and surface. */
export function activePromoNotices(
  surface: PromoSurface,
  date: string,
): PromoNotice[] {
  return loadPromosFile().notices.filter(
    (notice) =>
      notice.surfaces.includes(surface) &&
      date >= notice.startDate &&
      date <= notice.endDate,
  );
}
