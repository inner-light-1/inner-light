// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BrandLoader } from "@/shared/components/BrandLoader";
import { SkeletonCard, SkeletonHeading, SkeletonParagraph } from "@/shared/components/Skeletons";

export default function PanchangLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8" aria-busy="true">
      <BrandLoader size="inline" />
      <SkeletonHeading />
      <SkeletonParagraph lines={2} />
      <SkeletonCard className="h-56" />
    </main>
  );
}
