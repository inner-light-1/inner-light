// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { WidgetCampaign } from "@/features/widgets/widgetParams";
import { widgetAttributionHref } from "@/features/widgets/widgetParams";

type WidgetAttributionProps = {
  href: string;
  campaign: WidgetCampaign;
};

/**
 * Visible, clickable, dofollow credit required on every embeddable widget.
 * UTM: utm_source=widget&utm_medium=embed&utm_campaign=<widget-name>
 */
export function WidgetAttribution({ href, campaign }: WidgetAttributionProps) {
  const creditedHref = widgetAttributionHref(href, campaign);

  return (
    <p className="widget-credit">
      <a href={creditedHref} target="_blank" rel="noopener noreferrer">
        Powered by Inner Light
      </a>
    </p>
  );
}
