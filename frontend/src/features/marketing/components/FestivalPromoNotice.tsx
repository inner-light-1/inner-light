// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import {
  activePromoNotices,
  type PromoSurface,
} from "@/features/marketing/lib/promos";

type FestivalPromoNoticeProps = {
  surface: PromoSurface;
  date: string;
};

/** Short dated festival notice for Panchang and Choghadiya city pages. */
export function FestivalPromoNotice({ surface, date }: FestivalPromoNoticeProps) {
  const notices = activePromoNotices(surface, date);
  if (notices.length === 0) return null;

  return (
    <aside className="space-y-2" aria-label="Festival timing notices">
      {notices.map((notice) => (
        <p
          key={notice.id}
          className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-body-md text-on-surface"
        >
          <Link href={notice.href} className="font-medium text-primary underline-offset-2 hover:underline">
            {notice.label}
          </Link>
        </p>
      ))}
    </aside>
  );
}
