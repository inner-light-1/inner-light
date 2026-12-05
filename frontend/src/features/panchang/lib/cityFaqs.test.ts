// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ChoghadiyaPeriod, PanchangResult } from "../../../shared/api/types";
import { getAlmanacCity } from "../../../shared/config/cities";

import { choghadiyaCityFaqs, panchangCityFaqs } from "./cityFaqs";

const panchang: PanchangResult = {
  date: "2026-09-14",
  latitude: 19.054999,
  longitude: 72.8692035,
  timezone: "Asia/Kolkata",
  tithi: { index: 5, name: "Panchami", ends_at: "14:22:00" },
  nakshatra: { index: 1, name: "Ashwini", ends_at: "09:10:00" },
  yoga: { index: 1, name: "Vishkambha" },
  karana: { index: 1, name: "Bava" },
  vaara: { index: 1, name: "Somavara" },
  sunrise: "06:21:00",
  sunset: "18:34:00",
  moonrise: "08:00:00",
  moonset: "20:15:00",
  choghadiya: [],
  rahu_kaal: { start: "07:52:00", end: "09:24:00" },
  yamaganda: { start: "10:00:00", end: "11:30:00" },
  gulika: { start: "12:00:00", end: "13:30:00" },
  abhijit_muhurta: { start: "11:50:00", end: "12:38:00" },
};

const periods: ChoghadiyaPeriod[] = [
  { name: "Amrit", start: "06:21:00", end: "07:52:00", session: "day" },
  { name: "Shubh", start: "07:52:00", end: "09:24:00", session: "day" },
  { name: "Labh", start: "09:24:00", end: "10:55:00", session: "day" },
  { name: "Amrit", start: "18:34:00", end: "20:05:00", session: "night" },
  { name: "Chal", start: "20:05:00", end: "21:36:00", session: "night" },
];

describe("panchangCityFaqs", () => {
  it("answers with this city's live Tithi and Rahu Kaal", () => {
    const city = getAlmanacCity("mumbai");
    assert.ok(city);
    const faqs = panchangCityFaqs(city, panchang);
    const byQuestion = Object.fromEntries(faqs.map((item) => [item.question, item.answer]));
    assert.match(
      byQuestion[`What time is Rahu Kaal in ${city.name} today?`] ?? "",
      /^Rahu Kaal in Mumbai on 14 Sept? 2026 is 7:52 AM – 9:24 AM\.$/,
    );
    assert.match(
      byQuestion[`What is today's Tithi in ${city.name}?`] ?? "",
      /Tithi in Mumbai on 14 Sept? 2026 is Panchami/,
    );
    assert.match(byQuestion[`What is today's Tithi in ${city.name}?`] ?? "", /14:22|2:22 PM/);
    assert.match(
      byQuestion[`What time is sunrise in ${city.name} today?`] ?? "",
      /6:21 AM/,
    );
  });
});

describe("choghadiyaCityFaqs", () => {
  it("lists the computed Amrit windows for this city", () => {
    const city = getAlmanacCity("london");
    assert.ok(city);
    const faqs = choghadiyaCityFaqs(city, "2026-09-14", periods);
    const amrit = faqs.find((item) => item.question.includes("Amrit"));
    assert.ok(amrit);
    assert.match(amrit.answer, /London on 14 Sept? 2026/);
    assert.match(amrit.answer, /6:21 AM – 7:52 AM/);
    assert.match(amrit.answer, /6:34 PM – 8:05 PM/);
  });
});
