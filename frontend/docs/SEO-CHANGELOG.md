# SEO changelog

Indexability, redirects, robots.txt, and sitemap composition are frozen until
**2027-02-15**. Any change to those surfaces must update `seo/seo-manifest.json`
and add a dated entry here that names the changed paths and the reason.

---

## 2026-12-19 — add five 2027 blog posts to the recovery-core index

**Reason:** New `/blog/*` URLs must be `index, follow` with a self-canonical and
appear in `sitemap/blog.xml`. Existing live URLs, redirects, canonicals, robots
rules and hosting are unchanged. The SEO freeze still blocks index-rule changes
on existing pages until 2027-02-15.

**Indexable additions:**
- `/blog/mercury-retrograde-february-2027-each-sign`
- `/blog/basant-panchami-2027-saraswati-puja-muhurat-by-city`
- `/blog/chaitra-navratri-2027-ghatasthapana-by-city`
- `/blog/griha-pravesh-muhurat-2027-usa-uk-canada-india`
- `/blog/akshaya-tritiya-2027-muhurat-by-city`

## 2026-12-19 — robots.txt: drop Crawl-delay for * and Bingbot

**Reason:** Bingbot obeys `Crawl-delay: 10`, which throttled recrawl of the
static site to one request every 10 seconds. Search and AI user-agent groups
keep the same `Allow: /` and `Disallow: /api/` rules. Sitemap membership,
canonicals, redirects, and index/noindex policy are unchanged. Aggressive
scraper delays (AhrefsBot, SemrushBot, DotBot) stay in place.

**robots.txt:** removed `Crawl-delay: 10` from `User-agent: *` and the named
search/AI bots that shared that policy, including `Bingbot`.

**Sitemap XML:** unique `<loc>` set is unchanged. Child sitemaps now emit each
URL once (horoscope yesterday/tomorrow aliases had repeated the daily sign URL).

**Indexable additions (already live, index/follow, linked from `/blog`):**
22 `/blog/*` posts that were missing from `sitemap/blog.xml` because
`RECOVERY_CORE_MODE` excluded them while `blog/[slug]` still emitted
`index, follow`. Added to `RECOVERY_CORE_PATHS` so sitemap and index rules match.
No existing indexable URL was removed or noindexed. Canonicals and slugs unchanged.

## 2026-12-15 — seo-freeze: restore ranked city URLs + freeze CI

**Reason:** Search Console impressions collapsed after repeated index/canonical/redirect
churn and cold-miss 500s on on-demand city generation. Freeze `shouldIndex` /
recovery core as the single source of truth, restore the curated GSC-winning city
URLs at their original paths, and expand the three pages Google treated as
duplicates of another site.

**Indexable set:** 77 → **88** paths (+11). (Task brief estimated 85→96 from an older
sitemap count; `shouldIndex` / `RECOVERY_CORE_PATHS` on this branch measure **88**.)

**Indexable additions (+11):**

- `/panchang/choghadiya/sugar-land`
- `/panchang/choghadiya/markham`
- `/panchang/choghadiya/milton-keynes`
- `/panchang/choghadiya/ottawa`
- `/panchang/kolkata`
- `/panchang/leeds`
- `/panchang/sacramento`
- `/panchang/orlando`
- `/astrology/compatibility/libra-pisces`
- `/astrology/compatibility/aries-aquarius`
- `/learn/yoga`

**Infrastructure:**

- Added `seo/seo-manifest.json`, `scripts/build-seo-manifest.ts`, and
  `scripts/check-seo-freeze.ts` (wired into `prebuild` + CI).
- Day-variant URLs remain single-hop 301s onto the undated city today page.
- `RECOVERY_CORE_MODE` stays `true`; no other route/slug/robots decisions changed.
- DST notes: treat `Australia/Brisbane` (Gold Coast) as no-DST; report the next
  transition after the page’s local date (not the first spring change of the year).
