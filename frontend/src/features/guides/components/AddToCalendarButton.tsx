// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { MarkGlyph } from "@/features/discovery/Discovery";

type AddToCalendarButtonProps = {
  ics: string;
  filename: string;
  googleUrl: string;
};

export function AddToCalendarButton({ ics, filename, googleUrl }: AddToCalendarButtonProps) {
  function downloadIcs() {
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(href);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={downloadIcs}
        className="inline-flex items-center gap-2 border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-label-sm uppercase tracking-wider text-primary motion-safe:transition-colors hover:border-primary hover:bg-surface-container-low"
      >
        <MarkGlyph name="calendar" size="sm" className="text-primary" />
        Add to calendar
      </button>
      <a
        href={googleUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 font-mono text-label-sm uppercase tracking-wider text-secondary hover:text-on-surface"
      >
        <MarkGlyph name="external" size="sm" />
        Google Calendar
      </a>
    </div>
  );
}
