// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { TermLabel, type TermLabelMode } from "@/shared/components/TermLabel";
import { resolveNakshatraKey } from "@/shared/i18n/labels";

import { nakshatraPagePath } from "@/features/learn/nakshatra/structure";

type NakshatraLinkProps = {
  value: string;
  mode?: TermLabelMode;
};

export function NakshatraLink({ value, mode = "compact" }: NakshatraLinkProps) {
  const key = resolveNakshatraKey(value);
  const label = <TermLabel type="nakshatra" value={value} mode={mode} />;
  if (!key) return label;
  return (
    <Link href={nakshatraPagePath(key)} className="text-primary hover:text-primary-container">
      {label}
    </Link>
  );
}
