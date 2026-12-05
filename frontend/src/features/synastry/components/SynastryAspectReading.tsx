// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { AspectHit } from "@/shared/api/types";

import { aspectNarrative, topPlanetAspects } from "@/features/synastry/lib/aspectNotes";
import { ASPECT_LABELS, formatOrb } from "@/features/synastry/lib/aspectPoints";

type SynastryAspectReadingProps = {
  aspects: AspectHit[];
  personAName: string;
  personBName: string;
};

export function SynastryAspectReading({
  aspects,
  personAName,
  personBName,
}: SynastryAspectReadingProps) {
  const notable = topPlanetAspects(aspects);
  if (notable.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          Where the charts meet
        </p>
        <h2 className="font-serif text-headline-md text-on-surface">
          Tightest planet-to-planet contacts
        </h2>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Written from the measured aspect and orb. Traditional language describes the kind of
          contact, not whether a relationship will hold.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {notable.map((hit) => {
          const note = aspectNarrative(hit, personAName, personBName);
          return (
            <article
              key={`${hit.planet_a}-${hit.aspect}-${hit.planet_b}-${hit.orb}`}
              className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
                  {ASPECT_LABELS[hit.aspect]}
                </span>
                <span className="font-mono text-label-sm text-on-surface-variant">
                  orb {formatOrb(hit.orb)}
                </span>
              </div>
              <h3 className="font-serif text-headline-sm text-on-surface">{note.title}</h3>
              <p className="text-body-sm text-on-surface-variant">{note.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
