# SEO changelog

Indexability, redirects, robots.txt, and sitemap composition are frozen until
**2027-02-15**. Any change to those surfaces must update `seo/seo-manifest.json`
and add a dated entry here that names the changed paths and the reason.

---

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
