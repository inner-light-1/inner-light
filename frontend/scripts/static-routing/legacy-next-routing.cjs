// FROZEN COPY of the pre-export next.config.js redirects()/headers() definitions.
// Source of truth for scripts/generate-static-routing.cjs, which emits
// public/_redirects and public/_headers. next.config.js no longer carries these.

const REMOVED_GUIDES = require("../../src/features/guides/content/removed-guides.json");
const REDIRECTED_GUIDES = require("../../src/features/guides/content/redirected-guides.json");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  transpilePackages: ["next-mdx-remote"],
  // Small CI builders (2-core) need more than the default 60s per SSG page
  // before restart (home + horoscope still avoid live API at build).
  staticPageGenerationTimeout: 180,
  // Sitemap, learn pages, and word-floor checks read these via fs at runtime
  // (ISR). Dynamic path.join() is invisible to NFT tracing — pin them in.
  // Top-level on Next 15 (was experimental.* on 14).
  outputFileTracingIncludes: {
    "/sitemap/[id]": [
      "./content/learn/**/*",
      "./content/blog/**/*",
      "./data/**/*",
      "./src/app/guides/**/page.tsx",
    ],
    "/sitemap.xml": ["./content/learn/**/*", "./content/blog/**/*", "./data/**/*"],
    "/learn/[slug]": ["./content/learn/**/*"],
    "/blog/[slug]": ["./content/blog/**/*"],
    "/astrology/compatibility/[pair]": ["./data/compatibility/extended/**/*"],
    "/about": ["./content/trust/**/*"],
    "/methodology": ["./content/trust/**/*"],
    "/editorial-policy": ["./content/trust/**/*"],
  },
  async redirects() {
    // Trailing-slash duplicates go straight to the final URL so Next's automatic
    // `/path/` → `/path` hop does not stack into a redirect chain with these.
    const removedGuideRedirects = REMOVED_GUIDES.flatMap((slug) => [
      { source: `/guides/${slug}`, destination: "/festivals", statusCode: 301 },
      { source: `/guides/${slug}/`, destination: "/festivals", statusCode: 301 },
    ]);
    const blogGuideRedirects = Object.entries(REDIRECTED_GUIDES).flatMap(([slug, destination]) => [
      { source: `/guides/${slug}`, destination, statusCode: 301 },
      { source: `/guides/${slug}/`, destination, statusCode: 301 },
    ]);
    // Alias for older Diwali guide slug.
    const diwaliAliasRedirects = [
      { source: "/guides/diwali", destination: "/blog/diwali-2026-lakshmi-puja-time-by-city", statusCode: 301 },
      { source: "/guides/diwali/", destination: "/blog/diwali-2026-lakshmi-puja-time-by-city", statusCode: 301 },
    ];
    // React list keys used to be `${href}:${label}` or `${href}-${YYYY-MM-DD}`; those
    // strings leaked into the RSC payload and crawlers requested them as routes.
    // Date-glued festival/blog slugs and colon key-leaks → real paths (config only).
    const datedSlugRedirects = [
      {
        source: "/guides/:slug(.*)-:y(\\d{4})-:m(\\d{2})-:d(\\d{2})",
        destination: "/guides/:slug",
        statusCode: 301,
      },
      {
        source: "/blog/:slug(.*)-:y(\\d{4})-:m(\\d{2})-:d(\\d{2})",
        destination: "/blog/:slug",
        statusCode: 301,
      },
    ];
    const reactKeyLeakRedirects = [
      { source: "/astrology/synastry:Synastry", destination: "/astrology/synastry", statusCode: 301 },
      { source: "/numerology:Numerology", destination: "/numerology", statusCode: 301 },
      {
        source: "/numerology/life-path-calculator:Life Path",
        destination: "/numerology/life-path-calculator",
        statusCode: 301,
      },
      {
        source: "/astrology/birth-chart:Vedic Birth Chart (Kundli)",
        destination: "/astrology/birth-chart",
        statusCode: 301,
      },
      {
        source: "/astrology/western-natal-chart:Natal Chart",
        destination: "/astrology/western-natal-chart",
        statusCode: 301,
      },
      {
        source: "/astrology/horoscope:Today’s Horoscope",
        destination: "/astrology/horoscope",
        statusCode: 301,
      },
      { source: "/panchang:Panchang", destination: "/panchang", statusCode: 301 },
      {
        source: "/panchang/choghadiya:Choghadiya",
        destination: "/panchang/choghadiya",
        statusCode: 301,
      },
      {
        source: "/panchang/rahu-kaal:Rahu Kaal",
        destination: "/panchang/rahu-kaal",
        statusCode: 301,
      },
      {
        source: "/panchang/abhijit-muhurta:Abhijit Muhurta",
        destination: "/panchang/abhijit-muhurta",
        statusCode: 301,
      },
    ];
    // Collapse www → apex in one 301 hop (https://www and http://www when the
    // request reaches Next before a platform HTTPS upgrade).
    const hostRedirects = [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.inner-light.live" }],
        destination: "https://inner-light.live/:path*",
        statusCode: 301,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.inner-light.live" }],
        destination: "https://inner-light.live/",
        statusCode: 301,
      },
    ];
    return [
      ...hostRedirects,
      ...datedSlugRedirects,
      ...reactKeyLeakRedirects,
      ...removedGuideRedirects,
      ...blogGuideRedirects,
      ...diwaliAliasRedirects,
      { source: "/kundli", destination: "/learn/kundli", permanent: true },
      { source: "/kundli/", destination: "/learn/kundli", permanent: true },
      { source: "/birth-chart", destination: "/astrology/birth-chart", permanent: true },
      { source: "/birth-chart/", destination: "/astrology/birth-chart", permanent: true },
      {
        source: "/western-natal-chart",
        destination: "/astrology/western-natal-chart",
        permanent: true,
      },
      {
        source: "/western-natal-chart/",
        destination: "/astrology/western-natal-chart",
        permanent: true,
      },
      {
        source: "/navamsha-chart",
        destination: "/astrology/navamsha-chart",
        permanent: true,
      },
      {
        source: "/navamsha-chart/",
        destination: "/astrology/navamsha-chart",
        permanent: true,
      },
      {
        source: "/moon-sign-calculator",
        destination: "/astrology/moon-sign-calculator",
        permanent: true,
      },
      {
        source: "/moon-sign-calculator/",
        destination: "/astrology/moon-sign-calculator",
        permanent: true,
      },
      {
        source: "/sun-sign-calculator",
        destination: "/astrology/sun-sign-calculator",
        permanent: true,
      },
      {
        source: "/sun-sign-calculator/",
        destination: "/astrology/sun-sign-calculator",
        permanent: true,
      },
      {
        source: "/ascendant-calculator",
        destination: "/astrology/ascendant-calculator",
        permanent: true,
      },
      {
        source: "/ascendant-calculator/",
        destination: "/astrology/ascendant-calculator",
        permanent: true,
      },
      {
        source: "/life-path-calculator",
        destination: "/numerology/life-path-calculator",
        permanent: true,
      },
      {
        source: "/life-path-calculator/",
        destination: "/numerology/life-path-calculator",
        permanent: true,
      },
      { source: "/rahu-kaal", destination: "/panchang/rahu-kaal", permanent: true },
      { source: "/rahu-kaal/", destination: "/panchang/rahu-kaal", permanent: true },
      {
        source: "/abhijit-muhurta",
        destination: "/panchang/abhijit-muhurta",
        permanent: true,
      },
      {
        source: "/abhijit-muhurta/",
        destination: "/panchang/abhijit-muhurta",
        permanent: true,
      },
      { source: "/synastry", destination: "/astrology/synastry", permanent: true },
      { source: "/synastry/", destination: "/astrology/synastry", permanent: true },
      {
        source: "/choghadiya/cities",
        destination: "/panchang/choghadiya/cities",
        permanent: true,
      },
      {
        source: "/choghadiya/cities/",
        destination: "/panchang/choghadiya/cities",
        permanent: true,
      },
      {
        source: "/choghadiya/:city",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/choghadiya/:city/",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      { source: "/choghadiya", destination: "/panchang/choghadiya", permanent: true },
      { source: "/choghadiya/", destination: "/panchang/choghadiya", permanent: true },
      { source: "/astrology/calendar-2027", destination: "/astrology/2027-calendar", permanent: true },
      { source: "/astrology/calendar-2027/", destination: "/astrology/2027-calendar", permanent: true },
      {
        source: "/astrology/calendar-2027.ics",
        destination: "/astrology/2027-calendar.ics",
        permanent: true,
      },
      // Legacy /astrology/panchang paths → current /panchang tree (preserve equity).
      { source: "/astrology/panchang", destination: "/panchang", permanent: true },
      { source: "/astrology/panchang/", destination: "/panchang", permanent: true },
      {
        source: "/astrology/panchang/:path*",
        destination: "/panchang/:path*",
        permanent: true,
      },
      // Day segments are not indexable URLs. Edge 301 consolidates equity onto
      // the undated city today page before stale ISR HTML can answer 200.
      {
        source: "/panchang/choghadiya/:city/today",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/choghadiya/:city/today/",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/choghadiya/:city/yesterday",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/choghadiya/:city/yesterday/",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/choghadiya/:city/tomorrow",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/choghadiya/:city/tomorrow/",
        destination: "/panchang/choghadiya/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/today",
        destination: "/panchang/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/today/",
        destination: "/panchang/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/yesterday",
        destination: "/panchang/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/yesterday/",
        destination: "/panchang/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/tomorrow",
        destination: "/panchang/:city",
        permanent: true,
      },
      {
        source: "/panchang/:city/tomorrow/",
        destination: "/panchang/:city",
        permanent: true,
      },
      // Horoscope day variants soft-duplicated today pages. Edge 301 consolidates
      // crawl equity onto the undated today URL (matches panchang day policy).
      {
        source: "/astrology/horoscope/:sign/yesterday",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/yesterday/",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/tomorrow",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/tomorrow/",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/today",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/today/",
        destination: "/astrology/horoscope/:sign",
        permanent: true,
      },
      // Merged evergreen guides → sign profile
      {
        source: "/astrology/horoscope/:sign/personality",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/personality/",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/friendship",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/friendship/",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/lifestyle",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/lifestyle/",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/spirituality",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/spirituality/",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/dates",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
      {
        source: "/astrology/horoscope/:sign/dates/",
        destination: "/astrology/signs/:sign",
        permanent: true,
      },
    ];
  },
  async headers() {
    // AdSense needs script + frame + img + connect hosts; default-src 'self'
    // alone blocks pagead2 / doubleclick creatives after the loader runs.
    const adsenseHosts = [
      "https://pagead2.googlesyndication.com",
      "https://googleads.g.doubleclick.net",
      "https://tpc.googlesyndication.com",
      "https://www.google.com",
      "https://www.gstatic.com",
      "https://adservice.google.com",
      "https://*.googlesyndication.com",
      "https://*.doubleclick.net",
      "https://fundingchoicesmessages.google.com",
    ].join(" ");

    // Cloudflare Web Analytics beacon (static.cloudflareinsights.com) if the zone
    // auto-injects it; keep AdSense / Clarity / GTM hosts unchanged.
    const insightsHosts =
      "https://static.cloudflareinsights.com https://cloudflareinsights.com";
    const baseCsp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com ${insightsHosts} ${adsenseHosts}`,
      "style-src 'self' 'unsafe-inline' https://www.gstatic.com",
      `img-src 'self' data: blob: https://*.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com ${adsenseHosts}`,
      "font-src 'self' https://fonts.gstatic.com",
      `connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com ${insightsHosts} ${adsenseHosts}`,
      `frame-src 'self' ${adsenseHosts}`,
      "base-uri 'self'",
      "form-action 'self'",
    ];
    // Embed widgets: frame-ancestors * on every /widgets/* path (future widgets inherit).
    // /widgets showcase and the rest of the site stay frame-ancestors 'none'.
    // Multiple CSP headers are AND-combined, so embed paths must be excluded from siteCsp.
    const embedCsp = [...baseCsp, "frame-ancestors *"].join("; ");
    const siteCsp = [...baseCsp, "frame-ancestors 'none'"].join("; ");
    return [
      // Dated almanac city URLs stay crawlable but out of the index; canonical is undated.
      {
        source: "/panchang/:city",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/panchang/choghadiya/:city",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      // Share/query calculator URLs: middleware skips these paths for CDN cache;
      // header noindex backs meta robots so duplicates cannot enter the index.
      {
        source: "/astrology/western-natal-chart",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/birth-chart",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/moon-sign-calculator",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/sun-sign-calculator",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/ascendant-calculator",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/navamsha-chart",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/astrology/dasha",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/tools/vimshottari-dasha",
        has: [{ type: "query", key: "date" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/widgets/:path+",
        headers: [{ key: "Content-Security-Policy", value: embedCsp }],
      },
      {
        source: "/((?!widgets/).*)",
        headers: [{ key: "Content-Security-Policy", value: siteCsp }],
      },
      {
        source: "/",
        headers: [{ key: "Content-Security-Policy", value: siteCsp }],
      },
      {
        source: "/astrology/birth-chart",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/astrology/western-natal-chart",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/numerology",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/blog",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/blog/:path*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        source: "/data/places.json.gz",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Content-Type", value: "application/json" },
          { key: "Content-Encoding", value: "gzip" },
        ],
      },
      {
        source: "/data/places.json",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          { key: "Content-Type", value: "application/json" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
