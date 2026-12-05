// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Short notes for 1–9 and masters. Cheiro for planets; Pythagorean for path tone. */
export const NUMBER_TITLE: Record<number, string> = {
  1: "The beginner",
  2: "The diplomat",
  3: "The speaker",
  4: "The builder",
  5: "The messenger",
  6: "The harmonizer",
  7: "The analyst",
  8: "The steward",
  9: "The finisher",
  11: "The illuminator",
  22: "The master builder",
  33: "The teacher",
};

export const NUMBER_SENSE: Record<number, string> = {
  1: "Will, initiative, and a solar insistence on starting things.",
  2: "Partnership, tact, and a lunar sensitivity to the other person.",
  3: "Speech, expansion, and Jupiter’s appetite for expression.",
  4: "Structure, limitation, and the slow work of making form.",
  5: "Mercury: motion, language, curiosity, and change of scene.",
  6: "Venus: care, proportion, and the wish to make a home or a harmony.",
  7: "Study, withdrawal, and a taste for the inner mechanism of things.",
  8: "Saturn: authority, time, and the weight of material consequence.",
  9: "Mars and completion — heat that wants a finished act.",
  11: "A master number of 2. Vision and nervous illumination before it settles into ordinary diplomacy.",
  22: "A master number of 4. Large-scale building before it settles into ordinary structure.",
  33: "A master number of 6. Teaching and care at a wide scale.",
};

export const PINNACLE_SENSE: Record<number, string> = {
  1: "Independence and the need to start without waiting for permission.",
  2: "Cooperation, patience, and the work of pairing.",
  3: "Expression, social range, and creative output.",
  4: "Foundations, labor, and the refusal of shortcuts.",
  5: "Movement, study, and the breaking of a settled pattern.",
  6: "Duty to people close at hand, and the making of a stable center.",
  7: "Analysis, skill, and a more private inner life.",
  8: "Administration, means, and public consequence.",
  9: "Completion, release, and work that serves more than the household.",
  11: "Insight, counsel, and a demand for honesty of vision.",
  22: "Institutional building and long-range construction.",
  33: "Teaching, care, and responsibility held in public.",
};

export function numberTitle(value: number): string {
  return NUMBER_TITLE[value] ?? `Number ${value}`;
}

export function numberSense(value: number): string {
  return NUMBER_SENSE[value] ?? "Read this number through its ruling planet and the rest of the profile.";
}

export function pinnacleSense(value: number): string {
  return PINNACLE_SENSE[value] ?? PINNACLE_SENSE[value > 9 ? value % 9 || 9 : value] ?? "";
}
