// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import type { WidgetTheme } from "@/features/widgets/widgetParams";

import "@/features/widgets/widgetTheme.css";

type WidgetShellProps = {
  theme: WidgetTheme;
  children: ReactNode;
};

/** Applies light/dark CSS variables from the site palette for embed iframes. */
export function WidgetShell({ theme, children }: WidgetShellProps) {
  return (
    <div data-widget-theme={theme} className="widget-shell">
      {children}
    </div>
  );
}
