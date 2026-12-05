// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BrandLoader } from "@/shared/components/BrandLoader";
import { SkeletonCard, SkeletonHeading, SkeletonParagraph } from "@/shared/components/Skeletons";

export default function BlogLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8" aria-busy="true">
      <BrandLoader size="inline" />
      <SkeletonHeading />
      <SkeletonParagraph lines={2} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </main>
  );
}
