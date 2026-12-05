// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { site } from "@/shared/config/site";

/** Brand-owned public profiles only (no personal accounts). Used for JSON-LD sameAs + footer. */
export const BRAND_SOCIAL_PROFILES = [
  {
    id: "youtube" as const,
    label: "YouTube",
    href: "https://www.youtube.com/@Inner-Light-z",
  },
  {
    id: "facebook" as const,
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61594667157736",
  },
  {
    id: "instagram" as const,
    label: "Instagram",
    href: "https://www.instagram.com/inner_light_z/",
  },
  {
    id: "threads" as const,
    label: "Threads",
    href: "https://www.threads.net/@inner_light_z",
  },
] as const;

export const BRAND_SOCIAL_SAME_AS: string[] = BRAND_SOCIAL_PROFILES.map((p) => p.href);

export const BRAND_ORG_DESCRIPTION = site.description;
