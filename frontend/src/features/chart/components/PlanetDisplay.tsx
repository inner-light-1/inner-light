// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { TermLabel, type TermLabelMode } from "@/shared/components/TermLabel";
import { englishLabel } from "@/shared/i18n/labels";

import { AstroIcon } from "@/features/chart/components/AstroIcon";
import { formatLongitude } from "@/features/chart/lib/formatDegree";

type NameProps = {
  name: string;
  vedic: boolean;
  mode?: TermLabelMode;
};

export function PlanetName({ name, vedic, mode = "compact" }: NameProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <AstroIcon kind="planet" value={name} size="md" />
      {vedic ? <TermLabel type="planet" value={name} mode={mode} /> : englishLabel("planet", name)}
    </span>
  );
}

export function SignName({ name, vedic, mode = "compact" }: NameProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <AstroIcon kind="sign" value={name} size="md" />
      {vedic ? <TermLabel type="sign" value={name} mode={mode} /> : englishLabel("sign", name)}
    </span>
  );
}

export function LongitudeWithRetro({
  longitude,
  retrograde,
}: {
  longitude: number;
  retrograde: boolean;
}) {
  return (
    <span className="font-mono">
      {formatLongitude(longitude)}
      {retrograde ? <sup className="ml-0.5 font-semibold text-error">R</sup> : null}
    </span>
  );
}
