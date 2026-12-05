// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { HomeEphemerisTicker } from "@/features/marketing/components/HomeEphemerisTicker";
import { loadTodaysSky } from "@/features/sky/lib/loadTodaysSky";

/** Isolated async sky block for Suspense on the home page. */
export async function HomeLiveSkyAsync() {
  const sky = await loadTodaysSky();
  return <HomeEphemerisTicker sky={sky} />;
}
