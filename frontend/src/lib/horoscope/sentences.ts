// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Split prose into sentences without breaking on decimal points (e.g. 14.2°).
 * A period ends a sentence only when it is not between two digits.
 */
export function splitSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const out: string[] = [];
  let start = 0;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;

    if (ch === ".") {
      const prev = i > 0 ? trimmed[i - 1] : "";
      const next = i + 1 < trimmed.length ? trimmed[i + 1] : "";
      if (/\d/.test(prev) && /\d/.test(next)) continue;
    }

    // Consume repeated terminators.
    let end = i + 1;
    while (end < trimmed.length && /[.!?]/.test(trimmed[end]!)) end += 1;

    const piece = trimmed.slice(start, end).trim();
    if (piece) out.push(piece);
    start = end;
    i = end - 1;
  }

  const tail = trimmed.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

/** First N sentences of `text` (decimal-safe). */
export function firstSentences(text: string, count: number): string {
  return splitSentences(text).slice(0, count).join(" ");
}
