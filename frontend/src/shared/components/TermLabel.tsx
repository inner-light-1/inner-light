// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { resolveLabel, type LabelKind } from "@/shared/i18n/labels";

export type TermLabelMode = "compact" | "full";

type TermLabelProps = {
  type: LabelKind;
  value: string;
  showGloss?: boolean;
  /** compact = transliteration only (default). full = Devanagari + transliteration + English. */
  mode?: TermLabelMode;
};

/**
 * Canonical Vedic/Sanskrit display. Never hardcode these strings in pages.
 *
 * Compact (default): `Karka`. Full: `कर्क (Karka) · Cancer`.
 */
export function TermLabel({
  type,
  value,
  showGloss = false,
  mode = "compact",
}: TermLabelProps) {
  const entry = resolveLabel(type, value);
  if (!entry) {
    return (
      <span data-unresolved-term={type} data-unresolved-value={value}>
        {value}
      </span>
    );
  }

  if (mode === "compact") {
    return (
      <span>
        {entry.transliteration}
        {showGloss ? (
          <abbr
            className="ml-1 cursor-help no-underline text-on-surface-variant"
            title={entry.english}
          >
            (?)
          </abbr>
        ) : null}
      </span>
    );
  }

  return (
    <span>
      {entry.sanskritDisplay}
      <span className="text-on-surface-variant"> · {entry.english}</span>
    </span>
  );
}
