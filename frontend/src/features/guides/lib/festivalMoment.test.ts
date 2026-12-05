// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { requireFestivalGuide } from "@/features/guides/content/festivals2026";
import {
  buildFestivalCalendar,
  festivalCountdownLabel,
  festivalGuidesInSameMonth,
  guideSoughtInstant,
  neighboringFestivalGuides,
} from "@/features/guides/lib/festivalMoment";

describe("festivalMoment", () => {
  const diwali = requireFestivalGuide("diwali-muhurat-2026");

  it("resolves Diwali sunset in Asia/Kolkata to a real instant", () => {
    const instant = guideSoughtInstant(diwali);
    assert.ok(instant);
    // 2026-11-08 17:31:29 IST = 12:01:29 UTC
    assert.equal(instant.toISOString(), "2026-11-08T12:01:29.000Z");
  });

  it("counts whole days when more than 24h remain", () => {
    const now = new Date("2026-10-07T06:00:00.000Z");
    const label = festivalCountdownLabel(diwali, now);
    assert.match(label, /^\d+ days until Diwali$/);
    assert.ok(!label.includes("h "));
  });

  it("builds a downloadable ICS with TZID", () => {
    const calendar = buildFestivalCalendar(diwali);
    assert.ok(calendar);
    assert.match(calendar.ics, /BEGIN:VEVENT/);
    assert.match(calendar.ics, /DTSTART;TZID=Asia\/Kolkata:20261108T173129/);
    assert.match(calendar.googleUrl, /calendar\.google\.com/);
  });

  it("lists other festivals in the same civil month", () => {
    const peers = festivalGuidesInSameMonth("dhanteras");
    assert.ok(peers.some((guide) => guide.slug === "bhai-dooj"));
    assert.ok(peers.every((guide) => guide.date.startsWith("2026-11")));
    assert.ok(peers.every((guide) => guide.slug !== "dhanteras"));
    assert.ok(peers.every((guide) => guide.slug !== "diwali-muhurat-2026"));
  });

  it("orders previous/next by civil date among public guides", () => {
    const { previous, next } = neighboringFestivalGuides("dhanteras");
    assert.ok(previous);
    assert.equal(next?.slug, "naraka-chaturdashi");
  });

  it("loads guides from the 2026 seed including new festivals", () => {
    assert.equal(requireFestivalGuide("maha-shivaratri").date, "2026-02-15");
    assert.equal(requireFestivalGuide("diwali").slug, "diwali-muhurat-2026");
    assert.equal(requireFestivalGuide("karwa-chauth").tithi, "Krishna Chaturthi");
  });
});
