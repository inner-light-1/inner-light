// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import {
  SkeletonCard,
  SkeletonChip,
  SkeletonHeading,
  SkeletonParagraph,
} from "@/shared/components/Skeletons";
import { BrandLoader } from "@/shared/components/BrandLoader";

export default function HoroscopeSignLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading horoscope">
      <div className="flex items-center gap-3">
        <BrandLoader size="inline" />
        <SkeletonHeading />
      </div>
      <div className="flex flex-wrap gap-2">
        <SkeletonChip />
        <SkeletonChip />
        <SkeletonChip />
      </div>
      <SkeletonParagraph lines={4} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}
