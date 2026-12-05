// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { LoShuCell } from "@/shared/api/types";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { CHEIRO_DIGIT_PLANET } from "@/features/numerology/lib/correspondences";
import { loShuPlanes, notableLoShuCells, repeatDigit } from "@/features/numerology/lib/loShuPlanes";

type LoShuGridViewProps = {
  rows: LoShuCell[][];
  birthDateLabel: string;
};

export function LoShuGridView({ rows, birthDateLabel }: LoShuGridViewProps) {
  const planes = loShuPlanes(rows);
  const complete = planes.filter((plane) => plane.complete);
  const incomplete = planes.filter((plane) => !plane.complete);
  const notables = notableLoShuCells(rows);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-sm text-on-surface-variant">
        Digits 1–9 from {birthDateLabel} (day, month, year), zeros omitted, laid on the traditional
        Lo Shu square 4–9–2 / 3–5–7 / 8–1–6. A filled cell repeats the palace digit once for each
        hit. Empty means that digit never appears in the date. The name is not counted.
      </p>
      <div className="flex flex-col gap-1 bg-surface-container p-1">
        <table className="w-full max-w-sm border-separate border-spacing-1 text-center" aria-label="Lo Shu 3 by 3 grid">
          <tbody>
            {rows.map((row) => (
              <tr key={row.map((cell) => cell.digit).join("-")}>
                {row.map((cell) => {
                  const planet = CHEIRO_DIGIT_PLANET[cell.digit];
                  return (
                    <td
                      key={cell.digit}
                      className={`w-1/3 p-2 align-middle ${
                        cell.void
                          ? "bg-surface-container-low text-on-surface-variant"
                          : "bg-surface-container-lowest text-on-surface"
                      }`}
                    >
                      <span className="block text-left font-mono text-label-sm uppercase tracking-wider text-secondary">
                        {cell.digit}
                        {planet ? ` · ${planet}` : ""}
                      </span>
                      {cell.void ? (
                        <>
                          <span className="mt-1 block font-serif text-headline-md leading-none text-outline">
                            —
                          </span>
                          <span className="mt-1 block font-mono text-label-sm uppercase tracking-wider">
                            Empty
                          </span>
                        </>
                      ) : (
                        <span className="mt-1 flex flex-col items-center gap-1">
                          {planet ? <AstroIcon kind="planet" value={planet} size="sm" /> : null}
                          <span className="font-serif text-headline-sm leading-none">
                            {repeatDigit(cell.digit, cell.count)}
                          </span>
                          <span className="font-mono text-label-sm text-on-surface-variant">
                            {cell.count} {cell.count === 1 ? "hit" : "hits"}
                          </span>
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="flex flex-col gap-1 font-mono text-label-sm text-on-surface-variant">
        <div className="flex justify-between gap-4">
          <dt>Complete planes</dt>
          <dd className="text-right text-on-surface">
            {complete.length ? complete.map((plane) => plane.label).join("; ") : "None"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Open planes</dt>
          <dd className="text-right">
            {incomplete.length ? incomplete.map((plane) => plane.label).join("; ") : "None"}
          </dd>
        </div>
        {notables.map((cell) => (
          <div key={cell.digit} className="flex justify-between gap-4">
            <dt>
              {cell.count}× {cell.digit}
              {CHEIRO_DIGIT_PLANET[cell.digit] ? ` (${CHEIRO_DIGIT_PLANET[cell.digit]})` : ""}
            </dt>
            <dd className="text-right text-on-surface">Repeated in the date</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
