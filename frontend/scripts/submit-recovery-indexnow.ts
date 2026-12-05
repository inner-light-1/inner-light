/**
 * Submit only RECOVERY_CORE_PATHS to IndexNow (not the live/old full sitemap).
 *   INDEXNOW_KEY=… npx tsx scripts/submit-recovery-indexnow.ts
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { submitUrls } from "@/lib/indexnow";
import { RECOVERY_CORE_PATHS } from "@/lib/seo/recoveryCore";

try {
  const text = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    const [, name, raw] = match;
    if (process.env[name] !== undefined) continue;
    process.env[name] = raw.replace(/^["']|["']$/g, "").trim();
  }
} catch {
  /* optional */
}

async function main(): Promise<void> {
  const urls = RECOVERY_CORE_PATHS.map((p) =>
    p === "/" ? "https://inner-light.live/" : `https://inner-light.live${p}`,
  );
  const result = await submitUrls(urls);
  console.log(`submitted ${urls.length} core URLs`);
  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
