// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  CHALDEAN_COMPOUND_MEANINGS,
  CHALDEAN_LETTER_ROWS,
} from "@/features/numerology/chaldean/content";
import { DataTable } from "@/shared/components/DataTable";
import { Section } from "@/shared/components/Section";

export function ChaldeanLetterTable() {
  return (
    <section className="space-y-8">
      <Section
        title="Cheiro letter chart"
        lead={
          <>
            Digits 1–8 only. Nine is omitted. Source frame: Cheiro,{" "}
            <cite>Cheiro&apos;s Book of Numbers</cite> (1926).
          </>
        }
      >
        <DataTable aria-label="Chaldean letter to digit chart">
          <table>
            <thead>
              <tr>
                <th scope="col">Digit</th>
                <th scope="col">Letters</th>
              </tr>
            </thead>
            <tbody>
              {CHALDEAN_LETTER_ROWS.map((row) => (
                <tr key={row.digit}>
                  <td className="font-mono tabular-nums">{row.digit}</td>
                  <td>{row.letters}</td>
                </tr>
              ))}
              <tr>
                <td className="font-mono text-on-surface-variant">9</td>
                <td className="text-on-surface-variant">Sacred — not assigned to letters</td>
              </tr>
            </tbody>
          </table>
        </DataTable>
      </Section>

      <div>
        <h2 className="font-serif text-headline-md text-on-surface">Compound numbers 10–52</h2>
        <p className="mt-3 max-w-[68ch] text-body-md text-on-surface-variant">
          Original short readings for study. Traditional attributions follow Cheiro (1926); wording
          here is Aanukul Mishra&apos;s paraphrase, not a verbatim extract.
        </p>
        <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {CHALDEAN_COMPOUND_MEANINGS.map((item) => (
            <li
              key={item.number}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-3"
            >
              <p className="font-mono text-label-sm text-secondary">{item.number}</p>
              <p className="mt-1 text-body-md text-on-surface">{item.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
