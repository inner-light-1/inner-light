// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AspectHit } from "@/shared/api/types";

import {
  ASPECT_LABELS,
  aspectPointLabel,
  formatOrb,
  isHouseOverlayPoint,
} from "@/features/synastry/lib/aspectPoints";

const PLANET_SENSE: Record<string, string> = {
  Sun: "vitality, purpose, and the sense of self",
  Moon: "feeling, habit, and the daily emotional climate",
  Mercury: "speech, thought, and how information moves",
  Venus: "affection, taste, and the wish to join",
  Mars: "drive, heat, and the will to act",
  Jupiter: "meaning, growth, and goodwill",
  Saturn: "time, duty, and the pressure to consolidate",
  Uranus: "rupture, invention, and the need to differ",
  Neptune: "ideal, dissolution, and the porous boundary",
  Pluto: "depth, power, and irreversible change",
  Ascendant: "the way a person meets the world",
  "True Node": "the directional pull often associated with the North Node",
};

const ASPECT_SENSE: Record<string, string> = {
  conjunction: "A conjunction fuses two themes in the same place, so they are hard to tell apart.",
  opposition:
    "An opposition sets two themes across the wheel from each other and asks for awareness of polarity.",
  trine: "A trine describes ease of flow between two themes, often of a similar elemental tone.",
  square: "A square describes friction that demands work; the two themes provoke each other.",
  sextile: "A sextile describes opportunity: contact is available, and still has to be taken.",
};

function senseForPoint(label: string): string | null {
  if (PLANET_SENSE[label]) return PLANET_SENSE[label];
  const entry = Object.entries(PLANET_SENSE).find(
    ([key]) => key.toLowerCase() === label.toLowerCase(),
  );
  return entry ? entry[1] : null;
}

export function isMajorPlanetAspect(hit: AspectHit): boolean {
  return !isHouseOverlayPoint(hit.planet_a) && !isHouseOverlayPoint(hit.planet_b);
}

export function topPlanetAspects(aspects: AspectHit[], limit = 6): AspectHit[] {
  return aspects
    .filter(isMajorPlanetAspect)
    .slice()
    .sort((a, b) => a.orb - b.orb)
    .slice(0, limit);
}

export function aspectNarrative(
  hit: AspectHit,
  personAName: string,
  personBName: string,
): { title: string; body: string } {
  const a = aspectPointLabel(hit.planet_a);
  const b = aspectPointLabel(hit.planet_b);
  const aspect = ASPECT_LABELS[hit.aspect] ?? hit.aspect;
  const title = `${personAName}'s ${a} ${aspect.toLowerCase()} ${personBName}'s ${b}`;
  const aSense = senseForPoint(a);
  const bSense = senseForPoint(b);
  const aspectSense = ASPECT_SENSE[hit.aspect] ?? "";
  const planetClause =
    aSense && bSense
      ? ` ${a} names ${aSense}; ${b} names ${bSense}.`
      : "";
  const body = `${aspectSense}${planetClause} The measured angle is ${formatOrb(hit.angle)}, with an orb of ${formatOrb(hit.orb)}. This is a contact to be read, not a verdict on the relationship.`;
  return { title, body };
}
