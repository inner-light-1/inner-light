// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export const CHOGHADIYA_EXPLAINER_HEADING = "What is Choghadiya?";

export const CHOGHADIYA_EXPLAINER_BODY = `Choghadiya splits local daylight into eight equal watches and local night into eight more, timed from sunrise and sunset for the city and date on this page. Each watch is named Amrit, Shubh, Labh, Chal, Rog, Kaal, or Udveg. The weekday sets which name opens the day sequence; night follows its own fixed rotation. The day and night tables list clock start and end times for each watch. Amrit, Shubh, and Labh are traditionally read as favorable for new beginnings; Rog, Kaal, and Udveg call for caution; Chal is mixed. Watches are not forecasts. They are electional labels tied to this place's sunrise and sunset. Use it today: find the watch that contains your planned hour, then cross-check /panchang/rahu-kaal with the Panchang page for the same city before you treat the slot as clear.`;

export const CHOGHADIYA_FAQ = {
  question: CHOGHADIYA_EXPLAINER_HEADING,
  answer: CHOGHADIYA_EXPLAINER_BODY,
} as const;

export const CHOGHADIYA_FAQS = [
  {
    question: "How do I pick a Choghadiya for a specific hour?",
    answer:
      "Find the row whose start and end contain the clock time you can actually use. If that hour is between local sunrise and sunset, read the day table; after sunset, read the night table. Amrit, Shubh, and Labh are the names traditionally kept for a new start. Chal is the usual watch for travel. Rog, Kaal, and Udveg are the watches families postpone a beginning out of. Then check whether that same eighth of daylight is Rahu Kaal before you treat the slot as clear.",
  },
  {
    question: "Why is a night slot longer than a day slot in winter?",
    answer:
      "Each watch is one eighth of the real day or the real night, not a fixed 90 minutes. In northern winter the sun is up for less than twelve hours, so the eight day slots shrink and the eight night slots grow. On 1 January 2027 a Hamilton day slot is 67 minutes 56 seconds and a night slot about 112 minutes. Delhi, further south, stays closer to 78 and 102 minutes on the same Friday. Near an equinox, when day and night are both about twelve hours, every slot is about 90 minutes.",
  },
  {
    question: "Does the Choghadiya weekday change at midnight?",
    answer:
      "No. The day sequence starts at local sunrise, and the night sequence runs from sunset until the next sunrise. A slot after midnight still belongs to the weekday that began at the previous sunrise. Relabelling those hours with the next civil weekday scrambles the night order. Inner Light keeps the night table on the sunrise weekday.",
  },
  {
    question: "Is Amrit always the first watch of the morning?",
    answer:
      "Only on Monday. Monday’s day opens with Amrit because the Moon rules that weekday. Sunday opens with Udveg, Tuesday with Rog, Wednesday with Labh, Thursday with Shubh, Friday with Chal, and Saturday with Kaal. On a Friday the daytime Amrit is the third slot, after Chal and Labh. The first night watch is a different name again: Monday night opens with Chal, not with Amrit.",
  },
  {
    question: "Can I use Delhi’s table in another city?",
    answer:
      "Only as a method example. The names follow the weekday everywhere, but sunrise, sunset, and therefore every boundary move with latitude and longitude. On 1 January 2027 Amrit is 09:49–11:07 in Delhi and 10:07–11:15 in Hamilton, each in local time. Use the city page for the place where the action happens. This hub links the sixteen city tables that stay in the index.",
  },
  {
    question: "What if the favourable slot is also Rahu Kaal?",
    answer:
      "Both systems cut daylight into the same eight parts, so they can land on one window. On Tuesday that shared eighth is Shubh, and on Thursday it is Amrit. Many households give Rahu Kaal priority and wait for the next Amrit, Shubh, or Labh. Inner Light prints both timings and does not collapse them into a single verdict. Apply the rule your family actually follows.",
  },
];
