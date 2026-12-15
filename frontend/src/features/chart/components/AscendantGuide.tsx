// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { FaqList } from "@/features/content/components/FaqList";
import type { FaqItem } from "@/lib/seo/jsonld";

const RISING_SIGNS: { name: string; body: string }[] = [
  {
    name: "Aries rising",
    body: "Aries on the Ascendant tends to enter rooms already in motion. First reactions are fast, competitive, and blunt. The body language often looks ready for a challenge even when the chart’s Moon is softer.",
  },
  {
    name: "Taurus rising",
    body: "Taurus rising usually presents as steady and sensory. People notice the voice, the pace, and a preference for comfort before novelty. Decisions from the Ascendant favour what can be kept.",
  },
  {
    name: "Gemini rising",
    body: "Gemini rising scans and talks. The first impression is curious, restless, and verbally agile. The eastern horizon here privileges information exchange over ceremony.",
  },
  {
    name: "Cancer rising",
    body: "Cancer rising leads with caretaking and mood. The face and timing often protect an inner circle first. New situations are felt before they are analysed.",
  },
  {
    name: "Leo rising",
    body: "Leo rising projects warmth and centre-stage presence. Even quiet Leos rising still organise space around recognition. The Ascendant here wants a clear role.",
  },
  {
    name: "Virgo rising",
    body: "Virgo rising arrives already editing. The impression is precise, useful, and slightly reserved until the facts are sorted. Competence is the social signal.",
  },
  {
    name: "Libra rising",
    body: "Libra rising softens edges in public. Politeness, pairing, and aesthetic balance show before private opinions do. The Ascendant negotiates first.",
  },
  {
    name: "Scorpio rising",
    body: "Scorpio rising is watchful. Intensity and privacy register before small talk. People often feel seen—or tested—before they feel entertained.",
  },
  {
    name: "Sagittarius rising",
    body: "Sagittarius rising opens with range: humour, opinion, and forward motion. The body language points outward. Certainty arrives before footnotes.",
  },
  {
    name: "Capricorn rising",
    body: "Capricorn rising looks composed and adult. Authority, timing, and restraint shape the first handshake. Warmth may come later through trust, not display.",
  },
  {
    name: "Aquarius rising",
    body: "Aquarius rising signals difference. The first impression can be friendly yet detached, interested in systems and groups more than hierarchy.",
  },
  {
    name: "Pisces rising",
    body: "Pisces rising blurs hard outlines. Empathy, imagination, and porous boundaries show early. The Ascendant absorbs atmosphere before stating a position.",
  },
];

/** Six FAQs dedicated to the expanded ascendant calculator landing page. */
export const ASCENDANT_GUIDE_FAQS: FaqItem[] = [
  {
    question: "How does Inner Light compute the Ascendant?",
    answer:
      "From birth date, clock time, and geographic coordinates we compute local sidereal time, then the ecliptic longitude of the eastern horizon. That degree is named in the tropical or sidereal zodiac according to the toggle you choose. Whole-sign and quadrant house starts are derived from the same Ascendant degree.",
  },
  {
    question: "What is the fixed worked example on this page?",
    answer:
      "We use 1990-06-15 14:30 IST at Delhi (28.61°N, 77.21°E). At that civil instant the tropical Ascendant falls in Libra and the sidereal (Lahiri) Lagna falls in Virgo. The two frames share the sky; they disagree on the zero point by the ayanamsha (~23–24° in 1990).",
  },
  {
    question: "How fast does the Ascendant change?",
    answer:
      "On average about one sign every two hours, because the Earth rotates 360° in ~24 hours. Near the poles the ecliptic rises more obliquely, so some signs rush across the horizon and others linger. The table below lists approximate minutes per rising sign for Delhi, London, and New York on an equinox day.",
  },
  {
    question: "Tropical rising sign versus Vedic Lagna — which should I use?",
    answer:
      "Tropical rising is the Western seasonal frame. Sidereal Lagna is the Vedic stellar frame (Lahiri by default here). Neither is a floating guess: both are deterministic once time, place, and zodiac are fixed. Read the system your tradition uses; do not average them.",
  },
  {
    question: "How much birth-time error can flip the Ascendant?",
    answer:
      "Away from a sign boundary, ten minutes rarely matter. Within a few minutes of a boundary, the same error can flip the rising sign and every house cusp that follows. Hospital records beat remembered clock times.",
  },
  {
    question: "Does house system choice change the Ascendant degree?",
    answer:
      "No. Placidus, Koch, Equal, and whole-sign systems start from the same Ascendant degree. They disagree on where later house cusps fall, not on which degree was rising.",
  },
];

const LATITUDE_TABLE = [
  { city: "Delhi", lat: "28.6°N", minutes: "≈105–130" },
  { city: "London", lat: "51.5°N", minutes: "≈70–180" },
  { city: "New York", lat: "40.7°N", minutes: "≈90–150" },
] as const;

/**
 * Server-rendered guide (≥900 words) so the Ascendant calculator URL is not a
 * thin client shell. Calculator UI remains in BirthChartView above/below.
 */
export function AscendantGuide() {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10 border-t border-outline-variant pt-10">
      <header className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-md text-on-surface">
          How the Ascendant is calculated
        </h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          The Ascendant (Rising sign, Lagna) is the zodiac degree on the eastern horizon at the
          exact civil moment of birth for a specific latitude and longitude. It is not a planet.
          It is a geometric intersection of the local meridian, the equator, and the ecliptic.
          Inner Light’s calculator converts your birth clock into Universal Time, applies the
          site’s longitude to obtain local sidereal time (LST), then solves for the ecliptic
          longitude that was rising. That longitude is labelled in either the tropical zodiac
          (Western) or the sidereal zodiac with Lahiri ayanamsha (Vedic). The same degree seeds
          the twelve houses: whole-sign houses assign one sign per house from the rising sign;
          quadrant systems (Placidus and similar) keep the Ascendant as the 1st-house cusp and
          distribute the other cusps unevenly.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Sidereal time is the clock that tracks the stars rather than the Sun. Roughly, LST
          advances about four minutes per civil day relative to mean solar time because the Earth
          both rotates and orbits. Without LST, two births at the same clock time in cities on
          opposite meridians would be treated as identical—which they are not. Latitude matters
          because the ecliptic’s angle to the horizon changes with latitude: signs of long
          ascension take longer to rise at mid-latitudes, while signs of short ascension cross
          quickly. That is why a “two hours per sign” rule of thumb is only an average.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          The tropical versus sidereal toggle does not recompute the sky; it renames the same
          ecliptic degree. Tropical 0° Aries is the March equinox point. Sidereal 0° Aries follows
          the fixed-star frame offset by ayanamsha (about 24° in the mid-2020s). A birth with
          tropical Libra rising can therefore show sidereal Virgo Lagna without any contradiction
          in the underlying astronomy.
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-md text-on-surface">Worked example (fixed birth)</h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Take a fixed birth: 15 June 1990, 14:30 India Standard Time, Delhi at 28.6139°N,
          77.2090°E. Converted to UT the instant is 09:00 on the same civil date. Local sidereal
          time for that longitude places the eastern horizon in tropical Libra for the Ascendant
          degree, while Lahiri sidereal naming shifts the Lagna into Virgo. Moon and Sun positions
          for the same instant are computed from the ephemeris independently; only the horizon
          frame defines rising sign. Re-running the calculator above with these inputs should
          reproduce the same tropical/sidereal pair—use it as a regression check when comparing
          other software.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          If the birth time is moved twenty minutes earlier or later, the Ascendant degree slides
          along the ecliptic by roughly five degrees at Delhi’s latitude (order-of-magnitude).
          Near 0° of a sign that slide flips the rising sign label and remaps every whole-sign
          house. That sensitivity is why hospital-recorded times matter more for Lagna than for
          the Sun sign.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-md text-on-surface">
          How fast the Ascendant changes
        </h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Averaged over a day the Ascendant advances one sign in about two hours. At higher
          latitudes the distribution is uneven: some signs may take well under two hours, others
          well over. The table shows approximate minutes on the horizon per rising sign near the
          March equinox for three reference cities used throughout Inner Light’s almanac.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
            <thead>
              <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2">Latitude</th>
                <th className="px-3 py-2">Minutes per rising sign (approx. range)</th>
              </tr>
            </thead>
            <tbody>
              {LATITUDE_TABLE.map((row) => (
                <tr key={row.city} className="border-b border-outline-variant/70">
                  <td className="px-3 py-2">{row.city}</td>
                  <td className="px-3 py-2 font-mono text-label-sm">{row.lat}</td>
                  <td className="px-3 py-2 font-mono text-label-sm">{row.minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Polar latitudes exaggerate the effect until some signs barely rise. Inner Light’s city
          catalogue stays within inhabited mid-latitudes, but the same engine equation applies:
          horizon geometry first, zodiac naming second.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-headline-md text-on-surface">The twelve rising signs</h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          These sketches describe the Ascendant as a first impression and house anchor—not as a
          full personality replacement for Sun or Moon. Each block is two to three sentences so
          crawlers and readers see distinct rising-sign content on this URL.
        </p>
        <dl className="flex flex-col gap-5">
          {RISING_SIGNS.map((sign) => (
            <div key={sign.name}>
              <dt className="font-serif text-headline-sm text-on-surface">{sign.name}</dt>
              <dd className="mt-2 text-body-md leading-relaxed text-on-surface-variant">{sign.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-headline-md text-on-surface">Accuracy limits</h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Birth-time error is the dominant uncertainty. A five-minute mistake rarely matters in
          the middle of a sign; the same mistake at a cusp can change Lagna, relocate every
          whole-sign house, and alter which planets are considered angular. Rounded city
          coordinates (centre of a metro instead of the hospital) introduce smaller degree-level
          noise than a wrong timezone offset. Always confirm whether the recorded time was
          daylight-saving local time. Inner Light does not invent a birth time when none is
          supplied: without a clock time the Ascendant is withheld rather than guessed.
        </p>
        <p className="text-body-md leading-relaxed text-on-surface-variant">
          Ephemeris and ayanamsha choices are secondary once time and place are fixed. Switching
          from Lahiri to another ayanamsha can move a sidereal Lagna near a boundary; tropical
          calculations are unaffected by ayanamsha. House-system choice never moves the Ascendant
          degree itself.
        </p>
      </section>

      <FaqList heading="Ascendant calculator FAQ" items={ASCENDANT_GUIDE_FAQS} />
    </article>
  );
}
