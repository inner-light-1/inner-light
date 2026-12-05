// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { PanchangResult } from "@/shared/api/types";

import { TermLabel } from "@/shared/components/TermLabel";

type LimbProps = {
  term: "tithi" | "vaara" | "nakshatra" | "yoga" | "karana";
  name: string;
  nakshatra?: boolean;
};

function Limb({ term, name, nakshatra }: LimbProps) {
  return (
    <div className="flex flex-col gap-1 border border-outline-variant bg-surface-container-lowest p-3">
      <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
        <TermLabel type="term" value={term} />
      </span>
      <span className="text-body-md text-on-surface">
        {nakshatra ? <TermLabel type="nakshatra" value={name} /> : name}
      </span>
    </div>
  );
}

export function PanchangLimbs({ panchang }: { panchang: PanchangResult }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <Limb term="vaara" name={panchang.vaara.name} />
      <Limb term="tithi" name={panchang.tithi.name} />
      <Limb term="nakshatra" name={panchang.nakshatra.name} nakshatra />
      <Limb term="yoga" name={panchang.yoga.name} />
      <Limb term="karana" name={panchang.karana.name} />
    </div>
  );
}
