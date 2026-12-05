// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { ReservedExplainer } from "@/features/content/components/CalculatorLanding";
import { NAVAMSHA_EXPLAINER_BODY } from "@/features/chart/lib/explainer";

export function NavamshaHero() {
  return (
    <section className="max-w-3xl">
      <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
        Vedic astrology
      </p>
      <h1 className="mt-1 font-serif text-display-lg text-on-surface">Navamsha (D9)</h1>
    </section>
  );
}

export function NavamshaExplainer() {
  return (
    <ReservedExplainer
      heading="What is the Navamsha (D9) chart?"
      body={NAVAMSHA_EXPLAINER_BODY}
    />
  );
}
