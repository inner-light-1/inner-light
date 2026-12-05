// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Beginner path for /learn — six starter guides in a fixed sequence.
 */
export type BeginnerPathStep = {
  id: string;
  label: string;
  tag: string;
  why: string;
  href: string;
};

export const BEGINNER_PATH_STEPS: readonly BeginnerPathStep[] = [
  {
    id: "1",
    label: "What is a Kundli?",
    tag: "Sidereal Sky",
    why: "See the Vedic chart first: the D1 rashi wheel as a map of the sidereal sky at the moment of birth.",
    href: "/learn/kundli",
  },
  {
    id: "2",
    label: "What is Panchang?",
    tag: "Five Limbs",
    why: "Learn the five daily limbs of time: Tithi, Vara, Nakshatra, Yoga, and Karana.",
    href: "/learn/panchang",
  },
  {
    id: "3",
    label: "What is a natal chart?",
    tag: "Western Sphere",
    why: "Meet the Western tropical wheel: seasonal orientation, planetary longitudes, houses, and aspects.",
    href: "/learn/natal-chart",
  },
  {
    id: "4",
    label: "What is Life Path?",
    tag: "Pythagorean Math",
    why: "Start numerology simply: reducing a birth date to the primary Life Path number, including master numbers.",
    href: "/learn/life-path",
  },
  {
    id: "5",
    label: "What is Lagna?",
    tag: "Horizon Vector",
    why: "The Rising Sign: how the eastern horizon anchors the twelve-house wheel and defines planetary rulerships.",
    href: "/learn/lagna",
  },
  {
    id: "6",
    label: "Sidereal vs Tropical",
    tag: "Ayanamsha Shift",
    why: "Why the two zodiacs differ: axial precession, Lahiri ayanamsha, and when each frame is used.",
    href: "/learn/sidereal-vs-tropical",
  },
];
