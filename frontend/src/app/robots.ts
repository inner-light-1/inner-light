// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SEO FROZEN until 2027-02-15 — changes require seo-manifest + SEO-CHANGELOG entry.

import type { MetadataRoute } from "next";

import { CANONICAL_ORIGIN } from "@/lib/seo/pageMetadata";

/**
 * Allow normal search + AI search crawlers on public HTML.
 * Keep /api/ out of the index surface. Crawl-delay is advisory (honored by
 * some bots only); Cloudflare rate limiting should also cover /api/*.
 */
const CRAWL_POLICY: {
  allow: string;
  disallow: string[];
  crawlDelay?: number;
} = {
  allow: "/",
  disallow: ["/api/"],
  crawlDelay: 10,
};

/** Heavy dynamic calculator share URLs — discourage aggressive recrawl. */
const DYNAMIC_PATH_DISALLOW = [
  "/api/",
  "/*?*date=",
  "/*?*city=",
  "/*?*latitude=",
];

/** Explicit AI / search bots: same allow as "*", with crawl-delay. */
const AI_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Google-Extended",
  "GoogleOther",
  "Applebot-Extended",
  "Bingbot",
] as const;

/** Always the live apex host. Never localhost or www. */
export const ROBOTS_SITEMAP_URL = `${CANONICAL_ORIGIN}/sitemap.xml`;

// Required for `output: "export"`: emitted as out/robots.txt at build time.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...CRAWL_POLICY },
      ...AI_USER_AGENTS.map((userAgent) => ({ userAgent, ...CRAWL_POLICY })),
      // Aggressive SEO scrapers: allow content but throttle + soft-block query variants.
      {
        userAgent: "AhrefsBot",
        allow: "/",
        disallow: DYNAMIC_PATH_DISALLOW,
        crawlDelay: 30,
      },
      {
        userAgent: "SemrushBot",
        allow: "/",
        disallow: DYNAMIC_PATH_DISALLOW,
        crawlDelay: 30,
      },
      {
        userAgent: "DotBot",
        allow: "/",
        disallow: DYNAMIC_PATH_DISALLOW,
        crawlDelay: 60,
      },
    ],
    sitemap: ROBOTS_SITEMAP_URL,
  };
}
