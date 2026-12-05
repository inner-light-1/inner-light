// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { MangalDoshaCheck, MangalDoshaResult } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

const REFERENCE_TERM = {
  lagna: "lagna",
  moon: "Moon",
  venus: "Venus",
} as const;

const CANCELLATION_LABEL: Record<string, string> = {
  mars_exalted: "Mars exalted",
  mars_debilitated: "Mars debilitated",
  jupiter_conjunction_or_aspect: "Jupiter conjunction or aspect",
  mercury_conjunction_or_aspect: "Mercury conjunction or aspect",
  muhurta_chintamani_4_or_7_exempt_sign: "4th or 7th in an exempt sign",
  jataka_chandrika_movable_sign: "Mars in a movable sign in a counted house",
  lagna_in_cancer_or_leo: "Lagna in Cancer or Leo",
};

function ruleLabel(rule: string): string {
  return CANCELLATION_LABEL[rule] ?? rule.replaceAll("_", " ");
}

function CheckRow({ check }: { check: MangalDoshaCheck }) {
  const status = check.dosha_present
    ? `Mars is in whole-sign house ${check.house_from_reference} from this reference.`
    : `Mars is not in a counted house from this reference (house ${check.house_from_reference}).`;
  return (
    <div className="flex flex-col gap-1 border border-outline-variant bg-surface-container-low p-3">
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
        {check.reference === "lagna" ? (
          <TermLabel type="term" value="lagna" mode="compact" />
        ) : (
          <TermLabel type="planet" value={REFERENCE_TERM[check.reference]} mode="compact" />
        )}
      </p>
      <p className="text-body-md text-on-surface">{status}</p>
      {check.cancellation_applied && check.cancellation_rules.length > 0 ? (
        <p className="text-body-sm text-on-surface-variant">
          Cancellation returned: {check.cancellation_rules.map(ruleLabel).join("; ")}.
        </p>
      ) : null}
    </div>
  );
}

function mangalCountLabel(result: MangalDoshaResult): string {
  const checks = [result.from_lagna, result.from_moon, result.from_venus];
  const present = checks.filter((check) => check.dosha_present).length;
  const cancelled = checks.filter((check) => check.dosha_present && check.cancellation_applied).length;
  if (present === 0) return "0 of 3 counts";
  if (cancelled > 0) return `${present} of 3 counts · ${cancelled} with cancellation`;
  return `${present} of 3 counts`;
}

function PersonMangal({
  name,
  result,
  timeUnknown,
}: {
  name: string;
  result: MangalDoshaResult | null | undefined;
  timeUnknown: boolean;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="font-serif text-headline-sm text-on-surface">{name}</h4>
        {result ? (
          <span className="bg-surface-container px-2 py-1 font-mono text-label-sm text-on-surface">
            {mangalCountLabel(result)}
          </span>
        ) : null}
      </div>
      {result ? (
        <>
          <p className="text-body-sm text-on-surface-variant">
            Three independent whole-sign counts. Houses {result.dosha_houses.join(", ")}. The API
            does not collapse these into a single yes or no.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <CheckRow check={result.from_lagna} />
            <CheckRow check={result.from_moon} />
            <CheckRow check={result.from_venus} />
          </div>
        </>
      ) : (
        <p className="text-body-md text-on-surface-variant">
          {timeUnknown
            ? "Not computed. This check needs a known birth time so Lagna and house counts are real, not midnight placeholders."
            : "Mangal Dosha was not included in this kundli response."}
        </p>
      )}
    </article>
  );
}

export function MangalDoshaSection({
  personAName,
  personBName,
  mangalA,
  mangalB,
  timeUnknownA,
  timeUnknownB,
}: {
  personAName: string;
  personBName: string;
  mangalA: MangalDoshaResult | null | undefined;
  mangalB: MangalDoshaResult | null | undefined;
  timeUnknownA: boolean;
  timeUnknownB: boolean;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
          <TermLabel type="term" value="mangal_dosha" mode="compact" />
        </p>
        <h3 className="font-serif text-headline-sm text-on-surface">Comparative Mars counts</h3>
        <p className="mt-1 text-body-md text-on-surface-variant">
          Mars counted whole-sign from Lagna, Moon, and Venus separately. Returned on each person’s
          kundli when birth time is known.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PersonMangal name={personAName} result={mangalA} timeUnknown={timeUnknownA} />
        <PersonMangal name={personBName} result={mangalB} timeUnknown={timeUnknownB} />
      </div>
    </section>
  );
}
