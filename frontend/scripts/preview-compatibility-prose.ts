// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { assembleCompatibilityCopy } from "../src/features/daily/compatibilityProse";
import { TROPICAL_SIGN_SLUGS, tropicalSignIndex } from "../src/features/daily/signSlugs";

const libra = "libra" as const;

console.log("=== libra-libra ===");
console.log(assembleCompatibilityCopy(libra, libra));
console.log("");

for (const other of TROPICAL_SIGN_SLUGS) {
  if (other === libra) continue;
  const [a, b] =
    tropicalSignIndex(libra) <= tropicalSignIndex(other)
      ? [libra, other]
      : [other, libra];
  console.log(`=== ${a}-${b} ===`);
  console.log(assembleCompatibilityCopy(a, b));
  console.log("");
}
