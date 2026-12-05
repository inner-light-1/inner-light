// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { isTropicalSignSlug } from "@/features/daily/signSlugs";
import { HoroscopeSignChrome } from "@/features/horoscope/HoroscopeSignChrome";
import { NavigationProgress } from "@/shared/components/NavigationProgress";


type SignLayoutProps = {
  children: ReactNode;
  params: Promise<{ sign: string }>;
};

export default async function HoroscopeSignLayout({ children, params: paramsPromise }: SignLayoutProps) {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign)) notFound();

  return (
    <main className="min-h-screen w-full bg-surface">
      <div className="shell-container flex flex-col gap-10 py-8">
        <NavigationProgress />
        <HoroscopeSignChrome slug={params.sign} />
        <div id="horoscope-body" className="flex flex-col gap-10">
          {children}
        </div>
      </div>
    </main>
  );
}
