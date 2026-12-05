// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BrandLoader } from "@/shared/components/BrandLoader";
import {
  SkeletonCard,
  SkeletonHeading,
  SkeletonParagraph,
} from "@/shared/components/Skeletons";

export default function HomeLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-12 px-4 py-8" aria-busy="true">
      <div className="flex items-center gap-3">
        <BrandLoader size="block" label="Loading home" />
      </div>
      <SkeletonHeading />
      <SkeletonParagraph lines={3} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </main>
  );
}
