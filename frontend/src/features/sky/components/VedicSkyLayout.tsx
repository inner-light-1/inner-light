// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import { VedicSkyLine } from "@/features/sky/components/VedicSkyLine";

export default async function VedicSkyLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <VedicSkyLine />
      {children}
    </>
  );
}
