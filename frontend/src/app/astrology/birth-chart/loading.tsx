// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BrandLoader } from "@/shared/components/BrandLoader";
import { SkeletonCard, SkeletonHeading, SkeletonParagraph } from "@/shared/components/Skeletons";

export default function BirthChartLoading() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8" aria-busy="true">
      <BrandLoader size="block" label="Loading chart tool" />
      <SkeletonHeading />
      <SkeletonParagraph lines={3} />
      <SkeletonCard className="h-64" />
    </div>
  );
}
