// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { BrandLoader } from "@/shared/components/BrandLoader";
import { SkeletonHeading, SkeletonParagraph, SkeletonTableRows } from "@/shared/components/Skeletons";

export default function BlogArticleLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8" aria-busy="true">
      <BrandLoader size="block" label="Loading article" />
      <SkeletonHeading />
      <SkeletonParagraph lines={3} />
      <SkeletonTableRows rows={4} cols={4} />
      <SkeletonParagraph lines={5} />
    </main>
  );
}
