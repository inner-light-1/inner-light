import { coreLink } from "@/features/content/recoveryEnrichment/coreLinks";
import {
  AUTHOR_LINE,
  SOURCE_ALMANAC_FIXTURES,
  SOURCE_IANA,
  SOURCE_SWISS_EPHEMERIS,
} from "@/features/content/recoveryEnrichment/content/shared";
import type {
  CommonMistake,
  CoreEnrichmentContent,
  EnrichmentCell,
} from "@/features/content/recoveryEnrichment/types";

const QUALITY: Record<string, string> = {
  Amrit: "Auspicious",
  Shubh: "Auspicious",
  Labh: "Auspicious",
  Chal: "Neutral (travel)",
  Udveg: "Avoid new starts",
  Rog: "Avoid new starts",
  Kaal: "Avoid new starts",
};

type Slot = [name: string, start: string, end: string];

function slotRows(slots: Slot[]): EnrichmentCell[][] {
  return slots.map(([name, start, end], index) => [
    `Slot ${index + 1}`,
    name,
    start,
    end,
    QUALITY[name] ?? "",
  ]);
}

const SLOT_COLUMNS = ["Slot", "Choghadiya", "Start", "End", "Quality"];

const WEEKDAY_RULE_ROWS: EnrichmentCell[][] = [
  ["Sunday", "Sun", "Udveg", "Shubh", "—"],
  ["Monday", "Moon", "Amrit", "Chal", "Fixture: 21 Dec 2026"],
  ["Tuesday", "Mars", "Rog", "Kaal", "—"],
  ["Wednesday", "Mercury", "Labh", "Udveg", "—"],
  ["Thursday", "Jupiter", "Shubh", "Amrit", "—"],
  ["Friday", "Venus", "Chal", "Rog", "Fixture: 1 Jan 2027"],
  ["Saturday", "Saturn", "Kaal", "Labh", "Fixture: 5 Dec 2026"],
];

const SHARED_MISTAKES: CommonMistake[] = [
  {
    mistake: "Using fixed 90-minute slots",
    fix: "Divide the real daylight (sunrise to sunset) and the real night (sunset to next sunrise) by eight. In Hamilton on 21 Dec 2026 a day slot is 67 min 23 s and a night slot 112 min 41 s.",
  },
  {
    mistake: "Starting the day at midnight or 6:00",
    fix: "The Choghadiya day starts at local sunrise. Friday 1 Jan 2027 began at 07:13:33 in Delhi and 07:03:43 in Sharjah.",
  },
  {
    mistake: "Filing after-midnight slots under the next weekday",
    fix: "Night slots run from sunset to the next sunrise and keep the weekday that began at sunrise. The 00:24–02:06 Shubh slot in Delhi on the night of 1 Jan 2027 still follows Friday’s night order.",
  },
  {
    mistake: "Reusing another city’s times",
    fix: "Sunrise moves with latitude and longitude. On the same Friday, Amrit runs 09:42–11:02 in Sharjah but 10:07–11:15 in Hamilton (each in local time).",
  },
  {
    mistake: "Ignoring Rahu Kaal overlap",
    fix: "Rahu Kaal uses the same eight daylight parts. On Tuesday it coincides with Shubh and on Thursday with Amrit, so decide which rule your family follows before choosing a slot.",
  },
];

export const CHOGHADIYA_HUB_ENRICHMENT: CoreEnrichmentContent = {
  path: "/panchang/choghadiya",
  id: "choghadiya-hub",
  kicker: "How the times are calculated",
  intro: `Every Choghadiya table on Inner Light comes from two numbers per city per day: local sunrise and local sunset. The engine splits daylight into eight equal slots and night into eight equal slots, then names each slot from the weekday sequence. Slot length follows the season and the latitude: a December day slot in Hamilton (43° N) is near 68 minutes, while the same Friday in Sharjah (25° N) is about 80 minutes. The names do not change with latitude. To choose a watch, use the row that contains the hour you can keep, prefer Amrit, Shubh, or Labh for a beginning, and treat Chal as the travel watch. ${AUTHOR_LINE}`,
  method: {
    steps: [
      "Compute sunrise and sunset for the city’s latitude and longitude with the Swiss Ephemeris (upper limb, standard refraction).",
      "Day slot = (sunset − sunrise) ÷ 8. Night slot = (next sunrise − sunset) ÷ 8. Each boundary is rounded to the second.",
      "Name slot 1 from the weekday ruler (Sunday Udveg, Monday Amrit … Saturday Kaal), then continue the fixed order Udveg → Chal → Labh → Amrit → Kaal → Shubh → Rog.",
      "Mark Amrit, Shubh and Labh as auspicious, Chal as neutral, and Udveg, Rog and Kaal as times to avoid for new starts.",
      "Convert to the city’s IANA time zone so daylight saving is applied automatically.",
    ],
    sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_IANA, SOURCE_ALMANAC_FIXTURES],
  },
  examples: [
    {
      title: "Delhi, Friday 1 January 2027: eight day slots",
      summary:
        "Sunrise 07:13:33 and sunset 17:35:26 IST give 10 h 21 m 53 s of daylight. 37,313 s ÷ 8 = 4,664 s, so each day slot is about 77 min 44 s. Friday’s ruler is Venus, so slot 1 is Chal.",
      table: {
        caption: "Delhi (Asia/Kolkata), Friday 1 Jan 2027 — engine fixture",
        columns: SLOT_COLUMNS,
        rows: slotRows([
          ["Chal", "07:13:33", "08:31:18"],
          ["Labh", "08:31:18", "09:49:02"],
          ["Amrit", "09:49:02", "11:06:46"],
          ["Kaal", "11:06:46", "12:24:30"],
          ["Shubh", "12:24:30", "13:42:14"],
          ["Rog", "13:42:14", "14:59:58"],
          ["Udveg", "14:59:58", "16:17:42"],
          ["Chal", "16:17:42", "17:35:26"],
        ]),
        note: "Rahu Kaal on this Friday is 11:06:46–12:24:30, the same eighth as the Kaal slot.",
      },
    },
    {
      title: "Same Friday, four cities",
      summary:
        "The order of names is identical everywhere on a Friday; the clock times are not. Shorter winter daylight in Hamilton (43.3° N) makes every day slot about 10 minutes shorter than in Sharjah (25.3° N).",
      table: {
        caption: "Friday 1 Jan 2027, local clock time — engine fixtures",
        columns: ["City", "Time zone", "Sunrise", "Sunset", "Daylight", "Day slot", "Amrit window"],
        rows: [
          ["Delhi", "Asia/Kolkata", "07:13:33", "17:35:26", "10h 21m 53s", "77m 44s", "09:49:02–11:06:46"],
          ["Sharjah", "Asia/Dubai", "07:03:43", "17:39:43", "10h 36m 00s", "79m 30s", "09:42:43–11:02:13"],
          ["Hamilton", "America/Toronto", "07:51:22", "16:54:51", "9h 03m 29s", "67m 56s", "10:07:14–11:15:10"],
          ["Los Angeles", "America/Los_Angeles", "06:58:18", "16:54:56", "9h 56m 38s", "74m 35s", "09:27:27–10:42:02"],
        ],
      },
    },
    {
      title: "The weekday rule for slot 1",
      summary:
        "The first day slot belongs to the planet that rules the weekday; the first night slot is fixed separately. Three rows below are checked against prebuilt Inner Light fixtures for Delhi.",
      table: {
        caption: "First Choghadiya of the day and of the night",
        columns: ["Weekday", "Ruler", "First day slot", "First night slot", "Checked against"],
        rows: WEEKDAY_RULE_ROWS,
      },
    },
  ],
  results: {
    heading: "Results: Delhi across three dates",
    caption: "Delhi (Asia/Kolkata) — slot lengths and auspicious day windows",
    columns: ["Date", "Weekday", "Sunrise", "Sunset", "Day slot", "Night slot", "Amrit / Shubh / Labh (day)"],
    rows: [
      ["5 Dec 2026", "Saturday", "06:58:57", "17:24:07", "78m 09s", "101m 57s", "Shubh 08:17–09:35 · Labh 13:29–14:47 · Amrit 14:47–16:05"],
      ["21 Dec 2026", "Monday", "07:09:14", "17:28:54", "77m 27s", "102m 37s", "Amrit 07:09–08:26 · Shubh 09:44–11:01 · Labh 14:53–16:11 · Amrit 16:11–17:28"],
      ["1 Jan 2027", "Friday", "07:13:33", "17:35:26", "77m 45s", "102m 18s", "Labh 08:31–09:49 · Amrit 09:49–11:06 · Shubh 12:24–13:42"],
    ],
    note: "Slot lengths are the difference between the first two fixture boundaries, so they can differ by a second from the exact ÷ 8 value.",
  },
  mistakes: SHARED_MISTAKES,
  faqHeading: "Choghadiya calculation questions",
  faqs: [
    {
      question: "How long is one Choghadiya?",
      answer:
        "One eighth of the day or of the night, so it changes every day and in every city. In Delhi on 1 January 2027 a day slot is about 77 minutes 44 seconds and a night slot about 102 minutes. The common figure of 90 minutes is only true when day and night are both 12 hours.",
    },
    {
      question: "Which Choghadiya are auspicious?",
      answer:
        "Amrit, Shubh and Labh are treated as auspicious. Chal is neutral and traditionally suits travel. Udveg, Rog and Kaal are avoided for new starts. Inner Light labels every slot with one of these three groups.",
    },
    {
      question: "Why does the first slot change with the weekday?",
      answer:
        "Slot 1 belongs to the planet that rules the weekday: Sunday Udveg (Sun), Monday Amrit (Moon), Tuesday Rog (Mars), Wednesday Labh (Mercury), Thursday Shubh (Jupiter), Friday Chal (Venus), Saturday Kaal (Saturn). The rest follow a fixed rotation.",
    },
    {
      question: "Are the times adjusted for daylight saving?",
      answer:
        "Yes. Every city is converted with its IANA time zone. Los Angeles and Hamilton switch to daylight time on 14 March 2027 and back on 7 November 2027; Delhi and Sharjah do not observe daylight saving.",
    },
    {
      question: "What if Rahu Kaal falls inside a good Choghadiya?",
      answer:
        "Both systems use the same eight daylight parts, so they can coincide. On Tuesday Rahu Kaal matches the Shubh slot and on Thursday the Amrit slot. Many families give Rahu Kaal priority; Inner Light shows both so you can apply your own rule.",
    },
  ],
  related: [coreLink("/panchang"), coreLink("/panchang/rahu-kaal"), coreLink("/learn/choghadiya")],
  hub: coreLink("/panchang/choghadiya/cities"),
};

type ChoghadiyaCityFixture = {
  slug: "sharjah" | "hamilton" | "los-angeles";
  name: string;
  place: string;
  zone: string;
  dstNote: string;
  friday: { sunrise: string; sunset: string; daylight: string; slot: string; slots: Slot[] };
  mondayNight: { sunset: string; nextSunrise: string; length: string; slot: string; slots: Slot[] };
  rahu: EnrichmentCell[][];
  results: EnrichmentCell[][];
  delhiCompare: string;
};

const CITY_FIXTURES: Record<ChoghadiyaCityFixture["slug"], ChoghadiyaCityFixture> = {
  sharjah: {
    slug: "sharjah",
    name: "Sharjah",
    place: "Sharjah, United Arab Emirates (25.35° N, 55.42° E)",
    zone: "Asia/Dubai",
    dstNote:
      "No. The UAE does not observe daylight saving, so Sharjah times stay on UTC+4 (Asia/Dubai) all year.",
    friday: {
      sunrise: "07:03:43",
      sunset: "17:39:43",
      daylight: "10 h 36 m 00 s",
      slot: "79 min 30 s",
      slots: [
        ["Chal", "07:03:43", "08:23:13"],
        ["Labh", "08:23:13", "09:42:43"],
        ["Amrit", "09:42:43", "11:02:13"],
        ["Kaal", "11:02:13", "12:21:43"],
        ["Shubh", "12:21:43", "13:41:13"],
        ["Rog", "13:41:13", "15:00:43"],
        ["Udveg", "15:00:43", "16:20:13"],
        ["Chal", "16:20:13", "17:39:43"],
      ],
    },
    mondayNight: {
      sunset: "17:33:20",
      nextSunrise: "06:59:45",
      length: "13 h 26 m 25 s",
      slot: "100 min 48 s",
      slots: [
        ["Chal", "17:33:20", "19:14:08"],
        ["Rog", "19:14:08", "20:54:56"],
        ["Kaal", "20:54:56", "22:35:45"],
        ["Labh", "22:35:45", "00:16:33"],
        ["Udveg", "00:16:33", "01:57:21"],
        ["Shubh", "01:57:21", "03:38:09"],
        ["Amrit", "03:38:09", "05:18:57"],
        ["Chal", "05:18:57", "06:59:45"],
      ],
    },
    rahu: [
      ["5 Dec 2026", "Saturday", "09:29:04–10:48:55", "Rog (slot 3)", "11:47:29–12:30:04"],
      ["21 Dec 2026", "Monday", "08:18:31–09:37:46", "Kaal (slot 2)", "11:55:10–12:37:26"],
      ["1 Jan 2027", "Friday", "11:02:13–12:21:43", "Kaal (slot 4)", "12:00:31–12:42:56"],
    ],
    results: [
      ["5 Dec 2026", "Saturday", "06:49:23", "17:28:09", "79m 51s", "100m 15s", "Shubh 08:09–09:29 · Labh 13:28–14:48 · Amrit 14:48–16:08"],
      ["21 Dec 2026", "Monday", "06:59:15", "17:33:20", "79m 16s", "100m 48s", "Amrit 06:59–08:18 · Shubh 09:37–10:57 · Labh 14:54–16:14 · Amrit 16:14–17:33"],
      ["1 Jan 2027", "Friday", "07:03:43", "17:39:43", "79m 30s", "100m 32s", "Labh 08:23–09:42 · Amrit 09:42–11:02 · Shubh 12:21–13:41"],
    ],
    delhiCompare:
      "On 1 January 2027 Sharjah has 10 h 36 m of daylight against 10 h 21 m 53 s in Delhi, so each Sharjah day slot is 79 min 30 s instead of about 77 min 44 s, and every boundary shifts.",
  },
  hamilton: {
    slug: "hamilton",
    name: "Hamilton",
    place: "Hamilton, Ontario, Canada (43.26° N, 79.87° W)",
    zone: "America/Toronto",
    dstNote:
      "Yes. Hamilton uses America/Toronto, which moves from EST (UTC−5) to EDT (UTC−4) on 14 March 2027 and back on 7 November 2027. Inner Light applies the change automatically.",
    friday: {
      sunrise: "07:51:22",
      sunset: "16:54:51",
      daylight: "9 h 03 m 29 s",
      slot: "67 min 56 s",
      slots: [
        ["Chal", "07:51:22", "08:59:18"],
        ["Labh", "08:59:18", "10:07:14"],
        ["Amrit", "10:07:14", "11:15:10"],
        ["Kaal", "11:15:10", "12:23:06"],
        ["Shubh", "12:23:06", "13:31:02"],
        ["Rog", "13:31:02", "14:38:58"],
        ["Udveg", "14:38:58", "15:46:55"],
        ["Chal", "15:46:55", "16:54:51"],
      ],
    },
    mondayNight: {
      sunset: "16:47:12",
      nextSunrise: "07:48:36",
      length: "15 h 01 m 24 s",
      slot: "112 min 41 s",
      slots: [
        ["Chal", "16:47:12", "18:39:53"],
        ["Rog", "18:39:53", "20:32:33"],
        ["Kaal", "20:32:33", "22:25:14"],
        ["Labh", "22:25:14", "00:17:54"],
        ["Udveg", "00:17:54", "02:10:35"],
        ["Shubh", "02:10:35", "04:03:15"],
        ["Amrit", "04:03:15", "05:55:55"],
        ["Chal", "05:55:55", "07:48:36"],
      ],
    },
    rahu: [
      ["5 Dec 2026", "Saturday", "09:52:53–11:01:28", "Rog (slot 3)", "11:51:46–12:28:21"],
      ["21 Dec 2026", "Monday", "08:55:30–10:02:53", "Kaal (slot 2)", "11:59:42–12:35:38"],
      ["1 Jan 2027", "Friday", "11:15:10–12:23:06", "Kaal (slot 4)", "12:05:00–12:41:14"],
    ],
    results: [
      ["5 Dec 2026", "Saturday", "07:35:44", "16:44:22", "68m 35s", "111m 33s", "Shubh 08:44–09:52 · Labh 13:18–14:27 · Amrit 14:27–15:35"],
      ["21 Dec 2026", "Monday", "07:48:07", "16:47:12", "67m 23s", "112m 41s", "Amrit 07:48–08:55 · Shubh 10:02–11:10 · Labh 14:32–15:39 · Amrit 15:39–16:47"],
      ["1 Jan 2027", "Friday", "07:51:22", "16:54:51", "67m 56s", "112m 04s", "Labh 08:59–10:07 · Amrit 10:07–11:15 · Shubh 12:23–13:31"],
    ],
    delhiCompare:
      "Hamilton sits about 14.6° further north than Delhi. On 1 January 2027 it gets 9 h 03 m 29 s of daylight against 10 h 21 m 53 s in Delhi, so a Hamilton day slot is 67 min 56 s and a night slot about 112 minutes.",
  },
  "los-angeles": {
    slug: "los-angeles",
    name: "Los Angeles",
    place: "Los Angeles, California, United States (34.05° N, 118.24° W)",
    zone: "America/Los_Angeles",
    dstNote:
      "Yes. Los Angeles moves from PST (UTC−8) to PDT (UTC−7) on 14 March 2027 and back on 7 November 2027. Inner Light converts with America/Los_Angeles, so the change is automatic.",
    friday: {
      sunrise: "06:58:18",
      sunset: "16:54:56",
      daylight: "9 h 56 m 38 s",
      slot: "74 min 35 s",
      slots: [
        ["Chal", "06:58:18", "08:12:53"],
        ["Labh", "08:12:53", "09:27:27"],
        ["Amrit", "09:27:27", "10:42:02"],
        ["Kaal", "10:42:02", "11:56:37"],
        ["Shubh", "11:56:37", "13:11:12"],
        ["Rog", "13:11:12", "14:25:47"],
        ["Udveg", "14:25:47", "15:40:22"],
        ["Chal", "15:40:22", "16:54:56"],
      ],
    },
    mondayNight: {
      sunset: "16:47:58",
      nextSunrise: "06:54:54",
      length: "14 h 06 m 56 s",
      slot: "105 min 52 s",
      slots: [
        ["Chal", "16:47:58", "18:33:50"],
        ["Rog", "18:33:50", "20:19:42"],
        ["Kaal", "20:19:42", "22:05:34"],
        ["Labh", "22:05:34", "23:51:26"],
        ["Udveg", "23:51:26", "01:37:18"],
        ["Shubh", "01:37:18", "03:23:10"],
        ["Amrit", "03:23:10", "05:09:02"],
        ["Chal", "05:09:02", "06:54:54"],
      ],
    },
    rahu: [
      ["5 Dec 2026", "Saturday", "09:13:35–10:28:36", "Rog (slot 3)", "11:23:37–12:03:37"],
      ["21 Dec 2026", "Monday", "08:08:36–09:22:48", "Kaal (slot 2)", "11:31:25–12:10:59"],
      ["1 Jan 2027", "Friday", "10:42:02–11:56:37", "Kaal (slot 4)", "11:36:44–12:16:31"],
    ],
    results: [
      ["5 Dec 2026", "Saturday", "06:43:35", "16:43:38", "75m 00s", "105m 05s", "Shubh 07:58–09:13 · Labh 12:58–14:13 · Amrit 14:13–15:28"],
      ["21 Dec 2026", "Monday", "06:54:24", "16:47:58", "74m 12s", "105m 52s", "Amrit 06:54–08:08 · Shubh 09:22–10:37 · Labh 14:19–15:33 · Amrit 15:33–16:47"],
      ["1 Jan 2027", "Friday", "06:58:18", "16:54:56", "74m 35s", "105m 27s", "Labh 08:12–09:27 · Amrit 09:27–10:42 · Shubh 11:56–13:11"],
    ],
    delhiCompare:
      "Los Angeles is about 5.4° further north than Delhi. On 1 January 2027 it has 9 h 56 m 38 s of daylight against 10 h 21 m 53 s in Delhi, so each LA day slot is 74 min 35 s.",
  },
};

export type ChoghadiyaEnrichedCity = keyof typeof CITY_FIXTURES;

export const CHOGHADIYA_ENRICHED_CITIES = Object.keys(CITY_FIXTURES) as ChoghadiyaEnrichedCity[];

/** Shared city enrichment: same method, city-specific fixture rows and FAQs. */
export function choghadiyaCityEnrichment(slug: ChoghadiyaEnrichedCity): CoreEnrichmentContent {
  const city = CITY_FIXTURES[slug];
  const fridayAmrit = city.friday.slots[2];
  return {
    path: `/panchang/choghadiya/${city.slug}`,
    id: `choghadiya-${city.slug}`,
    kicker: `${city.name} Choghadiya method`,
    intro: `${city.name} Choghadiya times are computed for ${city.place} in ${city.zone}. Daylight and night are each cut into eight equal slots from local sunrise and sunset; the names follow the weekday order. The tables below are copied from the prebuilt ${city.name} engine fixtures. ${AUTHOR_LINE}`,
    method: {
      heading: `How ${city.name} Choghadiya is calculated`,
      steps: [
        `Compute sunrise and sunset for ${city.name} with the Swiss Ephemeris and convert to ${city.zone}.`,
        "Day slot = (sunset − sunrise) ÷ 8; night slot = (next sunrise − sunset) ÷ 8, boundaries rounded to the second.",
        "Name slot 1 from the weekday ruler and continue the fixed rotation Udveg → Chal → Labh → Amrit → Kaal → Shubh → Rog.",
        "Flag Amrit, Shubh and Labh as auspicious, Chal as neutral, and Udveg, Rog and Kaal as times to avoid for new starts.",
      ],
      sources: [SOURCE_SWISS_EPHEMERIS, SOURCE_IANA, SOURCE_ALMANAC_FIXTURES],
    },
    examples: [
      {
        title: `${city.name}, Friday 1 January 2027: day slots`,
        summary: `Sunrise ${city.friday.sunrise} and sunset ${city.friday.sunset} give ${city.friday.daylight} of daylight, so each day slot is ${city.friday.slot}. Friday is ruled by Venus, so the day opens with Chal.`,
        table: {
          caption: `${city.name} (${city.zone}), Friday 1 Jan 2027 — engine fixture`,
          columns: SLOT_COLUMNS,
          rows: slotRows(city.friday.slots),
        },
      },
      {
        title: `${city.name}, Monday night 21–22 December 2026`,
        summary: `Night runs from sunset ${city.mondayNight.sunset} to the next sunrise at ${city.mondayNight.nextSunrise}: ${city.mondayNight.length}, or ${city.mondayNight.slot} per slot. Monday night opens with Chal. Slots after midnight still belong to Monday.`,
        table: {
          caption: `${city.name} (${city.zone}), night of Monday 21 Dec 2026 — engine fixture`,
          columns: SLOT_COLUMNS,
          rows: slotRows(city.mondayNight.slots),
        },
      },
      {
        title: "Rahu Kaal and Abhijit Muhurta against the slots",
        summary:
          "Rahu Kaal uses the same eight daylight parts, so it always lands exactly on one Choghadiya slot. Abhijit Muhurta is centred on local solar noon and can straddle two slots.",
        table: {
          caption: `${city.name} — Rahu Kaal, matching slot, and Abhijit Muhurta`,
          columns: ["Date", "Weekday", "Rahu Kaal", "Same eighth as", "Abhijit Muhurta"],
          rows: city.rahu,
        },
      },
    ],
    results: {
      heading: `Results: ${city.name} across three dates`,
      caption: `${city.name} (${city.zone}) — slot lengths and auspicious day windows`,
      columns: ["Date", "Weekday", "Sunrise", "Sunset", "Day slot", "Night slot", "Amrit / Shubh / Labh (day)"],
      rows: city.results,
      note: "Slot lengths are the difference between the first two fixture boundaries, so they can differ by a second from the exact ÷ 8 value.",
    },
    mistakes: SHARED_MISTAKES,
    faqHeading: `${city.name} Choghadiya questions`,
    faqs: [
      {
        question: `How long is one Choghadiya in ${city.name}?`,
        answer: `It depends on the date. On Monday 21 December 2026 a ${city.name} day slot was ${city.results[1][4]} and a night slot ${city.results[1][5]}. Each is one eighth of that day’s daylight or night, never a fixed 90 minutes.`,
      },
      {
        question: `When does the first Choghadiya start in ${city.name}?`,
        answer: `At local sunrise. On Friday 1 January 2027 the first slot, Chal, starts at ${city.friday.sunrise} ${city.zone} time and runs to ${city.friday.slots[0][2]}.`,
      },
      {
        question: `When is Amrit Choghadiya in ${city.name} on 1 January 2027?`,
        answer: `The daytime Amrit slot is ${fridayAmrit[1]}–${fridayAmrit[2]} local time. It is the third slot of the Friday sequence Chal, Labh, Amrit, Kaal, Shubh, Rog, Udveg, Chal.`,
      },
      {
        question: `Do ${city.name} Choghadiya times change for daylight saving?`,
        answer: city.dstNote,
      },
      {
        question: `Why are ${city.name} times different from Delhi?`,
        answer: city.delhiCompare,
      },
    ],
    related: [
      coreLink(`/panchang/${city.slug}`),
      coreLink("/panchang/rahu-kaal"),
      coreLink("/learn/choghadiya"),
    ],
    hub: coreLink("/panchang/choghadiya"),
  };
}
