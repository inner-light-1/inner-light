// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { LoShuCell } from "@/shared/api/types";

export type LoShuPlane = {
  id: string;
  label: string;
  digits: [number, number, number];
  complete: boolean;
};

const PLANE_DEFS: { id: string; label: string; digits: [number, number, number] }[] = [
  { id: "mental", label: "Mental row (4–9–2)", digits: [4, 9, 2] },
  { id: "emotional", label: "Emotional row (3–5–7)", digits: [3, 5, 7] },
  { id: "practical", label: "Practical row (8–1–6)", digits: [8, 1, 6] },
  { id: "thought", label: "Thought column (4–3–8)", digits: [4, 3, 8] },
  { id: "will", label: "Will column (9–5–1)", digits: [9, 5, 1] },
  { id: "action", label: "Action column (2–7–6)", digits: [2, 7, 6] },
];

export function loShuPlanes(rows: LoShuCell[][]): LoShuPlane[] {
  const byDigit = new Map<number, LoShuCell>();
  for (const row of rows) {
    for (const cell of row) byDigit.set(cell.digit, cell);
  }
  return PLANE_DEFS.map((plane) => ({
    ...plane,
    complete: plane.digits.every((digit) => (byDigit.get(digit)?.count ?? 0) > 0),
  }));
}

export function repeatDigit(digit: number, count: number): string {
  return Array.from({ length: count }, () => String(digit)).join(", ");
}

/** Cells with three or more hits — the date really repeats that digit. */
export function notableLoShuCells(rows: LoShuCell[][]): LoShuCell[] {
  return rows.flat().filter((cell) => cell.count >= 3);
}
