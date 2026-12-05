// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export const CHOGHADIYA_EXPLAINER_HEADING = "What is Choghadiya?";

export const CHOGHADIYA_EXPLAINER_BODY = `Choghadiya splits local daylight into eight equal watches and local night into eight more, timed from sunrise and sunset for the city and date on this page. Each watch is named Amrit, Shubh, Labh, Chal, Rog, Kaal, or Udveg. The weekday sets which name opens the day sequence; night follows its own fixed rotation. The day and night tables list clock start and end times for each watch. Amrit, Shubh, and Labh are traditionally read as favorable for new beginnings; Rog, Kaal, and Udveg call for caution; Chal is mixed. Watches are not forecasts. They are electional labels tied to this place's sunrise and sunset. Use it today: find the watch that contains your planned hour, then cross-check /panchang/rahu-kaal with the Panchang page for the same city before you treat the slot as clear.`;

export const CHOGHADIYA_FAQ = {
  question: CHOGHADIYA_EXPLAINER_HEADING,
  answer: CHOGHADIYA_EXPLAINER_BODY,
} as const;

export const CHOGHADIYA_FAQS = [
  CHOGHADIYA_FAQ,
  {
    question: "Why do the times change from city to city?",
    answer:
      "Each watch is a fraction of local daylight or night. Sunrise and sunset move with longitude, latitude, and season, so the clock times move with them.",
  },
  {
    question: "How should I use the table?",
    answer:
      "Find the clock time you have in mind in the day or night column. The name of that row is the traditional classification of the watch. Read it as electional guidance for beginnings, not as a forecast of the day's events.",
  },
  {
    question: "How should I use this page today?",
    answer:
      "Pick the watch row that covers your planned hour, then compare it with Rahu Kaal on /panchang/rahu-kaal and the Panchang limbs for the same city so two electional rules do not contradict each other.",
  },
];
