// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { TrustPageView } from "@/features/marketing/components/TrustPageView";
import { CONTACT_DESCRIPTION, CONTACT_PARAGRAPHS, CONTACT_TITLE } from "@/features/marketing/trust";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: { absolute: "Contact Inner Light Support" },
    description: CONTACT_DESCRIPTION,
    canonical: "/contact",
  });
}

export default function ContactPage() {
  return (
    <TrustPageView
      title={CONTACT_TITLE}
      paragraphs={CONTACT_PARAGRAPHS}
      footer={
        <p className="max-w-3xl text-body-md text-on-surface">
          <a
            href="mailto:support@inner-light.live"
            className="text-primary hover:text-primary-container"
          >
            support@inner-light.live
          </a>
        </p>
      }
    />
  );
}
