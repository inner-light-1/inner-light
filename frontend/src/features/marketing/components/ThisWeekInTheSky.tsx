import Link from "next/link";

import { formatBlogDate } from "@/features/blog/formatDate";
import type { SkyEvent } from "@/features/sky/lib/skyEvents";
import { CALENDAR_2027_PATH, skyEventHref } from "@/features/sky/lib/skyEvents";
import { MarkIcon } from "@/features/discovery/Discovery";
import type { ExploreIconName } from "@/features/discovery/catalog";

const KIND_LABEL: Record<SkyEvent["kind"], string> = {
  retrograde: "Retrograde",
  moon: "Moon",
  festival: "Festival",
  eclipse: "Eclipse",
  other: "Sky",
};

const KIND_ICON: Record<SkyEvent["kind"], ExploreIconName> = {
  retrograde: "sparkle",
  moon: "moon",
  festival: "calendar",
  eclipse: "sun",
  other: "sparkle",
};

type ThisWeekInTheSkyProps = {
  events: SkyEvent[];
};

function eventDateLabel(startsAt: string): string {
  const day = startsAt.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return formatBlogDate(day);
  return day;
}

/** Upcoming sky cards from data/sky-events.json (Coming up on the home page). */
export function ThisWeekInTheSky({ events }: ThisWeekInTheSkyProps) {
  return (
    <section aria-label="Coming up" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="section-rule" aria-hidden />
          <h2 className="font-headline-lg text-headline-lg text-ink-primary">Coming up</h2>
        </div>
        <Link
          href={CALENDAR_2027_PATH}
          className="font-body-sm text-[13px] font-medium text-primary hover:underline"
        >
          Full 2027 astrology calendar →
        </Link>
      </div>
      {events.length === 0 ? (
        <p className="max-w-2xl font-body-md text-body-md text-ink-secondary">
          Upcoming retrograde, moon phase, and festival notes will appear here when the sky calendar
          data file is published.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {events.map((event) => {
            const href = skyEventHref(event);
            return (
              <article
                key={event.id}
                className="il-card flex flex-col justify-between space-y-4 rounded-2xl p-6 shadow-card transition-shadow hover:shadow-card-hover"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container text-primary">
                      <MarkIcon name={KIND_ICON[event.kind]} size="sm" />
                    </div>
                    <time
                      dateTime={event.startsAt.slice(0, 10)}
                      className="rounded bg-surface-container-low px-2.5 py-1 font-label-data text-label-data text-ink-secondary"
                    >
                      {eventDateLabel(event.startsAt)}
                    </time>
                  </div>
                  <div className="font-label-caps text-label-caps uppercase tracking-wider text-ink-muted">
                    {KIND_LABEL[event.kind]}
                  </div>
                  <h3 className="font-headline-md text-headline-md text-ink-primary">
                    <Link href={href} prefetch className="hover:text-primary">
                      {event.title}
                    </Link>
                  </h3>
                  <p className="font-body-sm text-body-sm leading-relaxed text-ink-secondary">
                    {event.summary}
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    href={href}
                    prefetch
                    className="inline-flex items-center gap-1 font-body-sm text-[13px] font-medium text-primary hover:underline"
                  >
                    Read more →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
