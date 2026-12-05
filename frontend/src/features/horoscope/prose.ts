// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import type { TimeFrame } from "@/features/horoscope/dates";
import type { HoroscopeCategory, HoroscopeSignal } from "@/features/horoscope/types";

function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function pickVariant<T>(seed: string, items: readonly T[]): T {
  return items[hashString(seed) % items.length];
}

function withFrame(text: string, frame: TimeFrame): string {
  const when =
    frame === "today"
      ? "today"
      : frame === "yesterday"
        ? "yesterday"
        : frame === "tomorrow"
          ? "tomorrow"
          : frame;
  return text.replaceAll("{{when}}", when);
}

const HOUSE_COPY: Record<HoroscopeCategory, Record<number, readonly string[]>> = {
  general: {
    // 1st house — self, identity, how you show up
    1: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 2nd house — money, resources, self-worth
    2: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 3rd house — communication, everyday connections, information
    3: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 4th house — home, family, private life
    4: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 5th house — romance, creativity, play, self-expression
    5: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 6th house — work, routine, health, daily systems
    6: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 7th house — partnership, one-on-one relationships, negotiation
    7: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 8th house — shared resources, transformation, deep change
    8: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 9th house — belief, learning, travel, the big picture
    9: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 10th house — career, public role, reputation
    10: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 11th house — friends, community, future plans, networks
    11: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
    // 12th house — rest, the unseen, endings, solitude
    12: [
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
      "Sample copy.",
    ],
  },
  love: {
    1: [
      "Sample copy.",
      "Sample copy.",
    ],
    2: [
      "Sample copy.",
      "Sample copy.",
    ],
    3: [
      "Sample copy.",
      "Sample copy.",
    ],
    4: [
      "Sample copy.",
      "Sample copy.",
    ],
    5: [
      "Sample copy.",
      "Sample copy.",
    ],
    6: [
      "Sample copy.",
      "Sample copy.",
    ],
    7: [
      "Sample copy.",
      "Sample copy.",
    ],
    8: [
      "Sample copy.",
      "Sample copy.",
    ],
    9: [
      "Sample copy.",
      "Sample copy.",
    ],
    10: [
      "Sample copy.",
      "Sample copy.",
    ],
    11: [
      "Sample copy.",
      "Sample copy.",
    ],
    12: [
      "Sample copy.",
      "Sample copy.",
    ],
  },
  career: {
    1: [
      "Sample copy.",
      "Sample copy.",
    ],
    2: [
      "Sample copy.",
      "Sample copy.",
    ],
    3: [
      "Sample copy.",
      "Sample copy.",
    ],
    4: [
      "Sample copy.",
      "Sample copy.",
    ],
    5: [
      "Sample copy.",
      "Sample copy.",
    ],
    6: [
      "Sample copy.",
      "Sample copy.",
    ],
    7: [
      "Sample copy.",
      "Sample copy.",
    ],
    8: [
      "Sample copy.",
      "Sample copy.",
    ],
    9: [
      "Sample copy.",
      "Sample copy.",
    ],
    10: [
      "Sample copy.",
      "Sample copy.",
    ],
    11: [
      "Sample copy.",
      "Sample copy.",
    ],
    12: [
      "Sample copy.",
      "Sample copy.",
    ],
  },
  money: {
    1: [
      "Sample copy.",
      "Sample copy.",
    ],
    2: [
      "Sample copy.",
      "Sample copy.",
    ],
    3: [
      "Sample copy.",
      "Sample copy.",
    ],
    4: [
      "Sample copy.",
      "Sample copy.",
    ],
    5: [
      "Sample copy.",
      "Sample copy.",
    ],
    6: [
      "Sample copy.",
      "Sample copy.",
    ],
    7: [
      "Sample copy.",
      "Sample copy.",
    ],
    8: [
      "Sample copy.",
      "Sample copy.",
    ],
    9: [
      "Sample copy.",
      "Sample copy.",
    ],
    10: [
      "Sample copy.",
      "Sample copy.",
    ],
    11: [
      "Sample copy.",
      "Sample copy.",
    ],
    12: [
      "Sample copy.",
      "Sample copy.",
    ],
  },
  health: {
    1: [
      "Sample copy.",
      "Sample copy.",
    ],
    2: [
      "Sample copy.",
      "Sample copy.",
    ],
    3: [
      "Sample copy.",
      "Sample copy.",
    ],
    4: [
      "Sample copy.",
      "Sample copy.",
    ],
    5: [
      "Sample copy.",
      "Sample copy.",
    ],
    6: [
      "Sample copy.",
      "Sample copy.",
    ],
    7: [
      "Sample copy.",
      "Sample copy.",
    ],
    8: [
      "Sample copy.",
      "Sample copy.",
    ],
    9: [
      "Sample copy.",
      "Sample copy.",
    ],
    10: [
      "Sample copy.",
      "Sample copy.",
    ],
    11: [
      "Sample copy.",
      "Sample copy.",
    ],
    12: [
      "Sample copy.",
      "Sample copy.",
    ],
  },
};

const ASPECT_COPY: Record<string, readonly string[]> = {
  "love:friction": [
    "Sample copy.",
    "Sample copy.",
  ],
  "love:blend": [
    "Sample copy.",
    "Sample copy.",
  ],
  "love:ease": [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  "career:friction": [
    "Sample copy.",
    "Sample copy.",
  ],
  "career:blend": [
    "Sample copy.",
  ],
  "career:ease": [
    "Sample copy.",
  ],
  "health:friction": [
    "Sample copy.",
    "Sample copy.",
  ],
  "health:blend": [
    "Sample copy.",
  ],
  "money:ease": [
    "Sample copy.",
  ],
  "money:blend": [
    "Sample copy.",
  ],
  "general:ease": [
    "Sample copy.",
  ],
  "general:blend": [
    "Sample copy.",
  ],
  "general:friction": [
    "Sample copy.",
  ],
};

const ADVICE: readonly string[] = [
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
  "Sample copy.",
];

const THEMES: Record<string, readonly string[]> = {
  self: ["Sample copy.", "Sample copy."],
  resources: ["Enough, counted honestly", "Keeping what holds"],
  messages: ["Sample copy.", "Sample copy."],
  home: ["A quieter base", "Sample copy."],
  romance: ["Play before pressure", "A warmer risk"],
  routine: ["Sample copy.", "Competence as care"],
  partnership: ["One honest conversation", "Sample copy."],
  depth: ["What sits underneath", "Intensity, slowed down"],
  horizon: ["A wider map", "Curiosity over habit"],
  ambition: ["Sample copy.", "Sample copy."],
  allies: ["The right room", "Asking for backup"],
  retreat: ["A necessary margin", "Sample copy."],
  friction: ["Heat, handled well", "A useful snag"],
  blend: ["Sample copy.", "A closer focus"],
  ease: ["A fair wind", "Sample copy."],
};

const PLANET_CLAUSE: Record<string, readonly string[]> = {
  sun: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  moon: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  mercury: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  venus: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  mars: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  jupiter: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
  saturn: [
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
    "Sample copy.",
  ],
};

function countLines(bank: object): number {
  let total = 0;
  for (const value of Object.values(bank)) {
    if (Array.isArray(value)) {
      total += value.length;
    } else if (value && typeof value === "object") {
      for (const lines of Object.values(value)) {
        if (Array.isArray(lines)) total += lines.length;
      }
    }
  }
  return total;
}

/** Count of reusable copy templates (planet clauses, house banks, aspect accents, themes, advice). */
export function interpretationTemplateCount(): number {
  return (
    countLines(PLANET_CLAUSE) +
    countLines(HOUSE_COPY) +
    countLines(ASPECT_COPY) +
    ADVICE.length +
    Object.values(THEMES).reduce((sum, lines) => sum + lines.length, 0)
  );
}

export function lineForSignal(signal: HoroscopeSignal, frame: TimeFrame, salt: string): string {
  if (signal.house >= 1) {
    const clauses = PLANET_CLAUSE[signal.planetKey] ?? PLANET_CLAUSE.sun;
    const clause = withFrame(
      pickVariant(`${salt}|${signal.planetKey}|${signal.house}|voice`, clauses),
      frame,
    );
    const bank = HOUSE_COPY[signal.category]?.[signal.house];
    if (bank?.length) {
      const situation = withFrame(
        pickVariant(`${salt}|${signal.planetKey}|${signal.house}|house`, bank),
        frame,
      );
      return `${clause} ${situation}`;
    }
    return withFrame(clause, frame);
  }
  const key = `${signal.category}:${signal.theme}`;
  const options = ASPECT_COPY[key];
  if (options?.length) return withFrame(pickVariant(`${signal.seed}|${salt}`, options), frame);
  return withFrame("Sample copy.", frame);
}

export function themeTitle(theme: string, seed: string): string {
  const options = THEMES[theme] ?? ["A useful focus"];
  return pickVariant(seed, options);
}

export function adviceLine(seed: string, frame: TimeFrame): string {
  return withFrame(pickVariant(`${seed}|advice`, ADVICE), frame);
}

export function secondLine(
  primary: HoroscopeSignal,
  frame: TimeFrame,
  salt: string,
  accent?: HoroscopeSignal,
): string | null {
  if (primary.planets.includes("Saturn") && (primary.category === "career" || primary.category === "health")) {
    return withFrame(
      pickVariant(`${salt}|sat`, [
        "Sample copy.",
        "Sample copy.",
      ]),
      frame,
    );
  }
  if (primary.planets.includes("Mercury") && primary.reason.includes(":R")) {
    return "Sample copy.";
  }
  if (primary.planets.includes("Venus") && primary.reason.includes(":R")) {
    return "Sample copy.";
  }
  if (primary.planets.includes("Mars") && primary.reason.includes(":R")) {
    return "Sample copy.";
  }
  if (accent && (accent.theme === "friction" || accent.theme === "blend" || accent.theme === "ease")) {
    const key = `${accent.category}:${accent.theme}`;
    const options = ASPECT_COPY[key];
    if (options?.length) {
      return withFrame(
        pickVariant(`${salt}|${primary.house}|${accent.seed}|accent`, options),
        frame,
      );
    }
  }
  return null;
}
