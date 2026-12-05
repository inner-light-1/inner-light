// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

import {
  TROPICAL_SIGN_SLUGS,
  signKeyFromTropicalSlug,
  type TropicalSignSlug,
} from "@/features/daily/signSlugs";
import {
  compatibilityWidgetPreview,
  parseCompatibilityWidgetSigns,
} from "@/features/widgets/compatibilityPreview";
import { WidgetAttribution } from "@/features/widgets/WidgetAttribution";
import { WidgetThemeGate } from "@/features/widgets/WidgetThemeGate";
import { SIGNS } from "@/shared/i18n/labels";

type CompatibilityWidgetProps = {
  a: TropicalSignSlug;
  b: TropicalSignSlug;
  preview: string;
  href: string;
};

function signLabel(slug: TropicalSignSlug): string {
  const key = signKeyFromTropicalSlug(slug);
  return key ? SIGNS[key].english : slug;
}

export function CompatibilityWidget({ a, b, preview, href }: CompatibilityWidgetProps) {
  const [view, setView] = useState({ a, b, preview, href });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const signs = parseCompatibilityWidgetSigns(params.get("a") ?? undefined, params.get("b") ?? undefined);
    const next = compatibilityWidgetPreview(signs.a, signs.b);
    setView({ a: signs.a, b: signs.b, preview: next.preview, href: next.href });
  }, []);

  return (
    <WidgetThemeGate>
      {(theme) => (
        <div className="widget-panel">
          <p className="widget-eyebrow">Sun sign compatibility</p>
          <form className="widget-form" method="get" action="/widgets/compatibility">
            <input type="hidden" name="theme" value={theme} />
            <div className="widget-form-row">
              <label htmlFor="widget-compat-a">Sign A</label>
              <select
                id="widget-compat-a"
                name="a"
                value={view.a}
                onChange={(event) =>
                  setView((current) => ({ ...current, a: event.target.value as TropicalSignSlug }))
                }
                className="widget-select"
              >
                {TROPICAL_SIGN_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {signLabel(slug)}
                  </option>
                ))}
              </select>
            </div>
            <div className="widget-form-row">
              <label htmlFor="widget-compat-b">Sign B</label>
              <select
                id="widget-compat-b"
                name="b"
                value={view.b}
                onChange={(event) =>
                  setView((current) => ({ ...current, b: event.target.value as TropicalSignSlug }))
                }
                className="widget-select"
              >
                {TROPICAL_SIGN_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>
                    {signLabel(slug)}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="widget-button">
              Compare
            </button>
          </form>
          <p className="widget-headline">{view.preview}</p>
          <WidgetAttribution href={view.href} campaign="compatibility" />
        </div>
      )}
    </WidgetThemeGate>
  );
}
