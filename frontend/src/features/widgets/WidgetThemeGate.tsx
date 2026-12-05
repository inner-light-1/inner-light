// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { Suspense, useMemo, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

import { WidgetShell } from "@/features/widgets/WidgetShell";
import { parseWidgetTheme, type WidgetTheme } from "@/features/widgets/widgetParams";

type WidgetThemeGateProps = {
  children: (theme: WidgetTheme) => ReactNode;
  fallbackTheme?: WidgetTheme;
};

function ThemeReader({ children, fallbackTheme = "light" }: WidgetThemeGateProps) {
  const params = useSearchParams();
  const theme = useMemo(
    () => parseWidgetTheme(params.get("theme") ?? undefined),
    [params],
  );
  return <WidgetShell theme={theme}>{children(theme)}</WidgetShell>;
}

/** Applies ?theme= without forcing the server page into dynamic rendering. */
export function WidgetThemeGate({ children, fallbackTheme = "light" }: WidgetThemeGateProps) {
  return (
    <Suspense
      fallback={<WidgetShell theme={fallbackTheme}>{children(fallbackTheme)}</WidgetShell>}
    >
      <ThemeReader fallbackTheme={fallbackTheme}>{children}</ThemeReader>
    </Suspense>
  );
}
