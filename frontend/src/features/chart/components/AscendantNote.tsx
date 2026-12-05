// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { englishLabel, resolveSignKey } from "@/shared/i18n/labels";

import { ASCENDANT_COPY } from "@/features/chart/lib/ascendantCopy";

type AscendantNoteProps = {
  sign: string;
  vedic: boolean;
};

export function AscendantNote({ sign, vedic }: AscendantNoteProps) {
  const key = resolveSignKey(sign);
  const copy = key ? ASCENDANT_COPY[key] : null;
  if (!copy) return null;
  const signName = englishLabel("sign", sign);

  return (
    <div className="border border-outline-variant bg-surface-container-lowest p-6">
      <h3 className="font-serif text-headline-md text-on-surface">
        {vedic ? `About ${signName} rising (Lagna)` : `About ${signName} rising`}
      </h3>
      <p className="mt-3 text-body-md text-on-surface-variant">{copy}</p>
    </div>
  );
}
