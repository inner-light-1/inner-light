// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { AuthorView } from "@/features/marketing/components/AuthorView";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { AUTHOR_BIO, AUTHOR_NAME } from "@/shared/config/author";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: AUTHOR_NAME,
    description: AUTHOR_BIO,
    canonical: "/author/aanukul-mishra",
  });
}

export default function AuthorPage() {
  return <AuthorView />;
}
