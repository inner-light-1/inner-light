import type { Metadata } from "next";
import Link from "next/link";

import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { CopyEmbedButton } from "@/features/widgets/CopyEmbedButton";
import {
  COMPATIBILITY_EMBED,
  FESTIVAL_EMBED,
  HOROSCOPE_EMBED,
  LIFE_PATH_EMBED,
  MOON_PHASE_EMBED,
  RETROGRADES_EMBED,
  SKY_STATUS_EMBED,
  compatibilityEmbedCode,
  festivalEmbedCode,
  horoscopeEmbedCode,
  lifePathEmbedCode,
  moonPhaseEmbedCode,
  retrogradesEmbedCode,
  skyStatusEmbedCode,
} from "@/features/widgets/embedCode";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  breadcrumbListJsonLd,
  itemListJsonLd,
  jsonLdDocument,
  pageUrl,
  webApplicationJsonLd,
} from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Free Astrology Widgets for Your Website (HTML Embed)",
    description:
      "Free HTML iframe astrology widgets for blogs and sites: moon phase, moon + Mercury status, daily horoscope, Mercury retrograde, festival countdown, sun-sign compatibility, and Life Path — no signup, no ads, Swiss Ephemeris data, updates daily.",
    canonical: "/widgets",
  });
}

type ShowcaseCardProps = {
  id: string;
  moduleId: string;
  suits: string;
  title: string;
  body: string;
  previewLabel: string;
  previewNote: string;
  previewSrc: string;
  previewTitle: string;
  width: number;
  height: number;
  code: string;
  toolHref: string;
  toolLabel: string;
};

function ShowcaseCard({
  id,
  moduleId,
  suits,
  title,
  body,
  previewLabel,
  previewNote,
  previewSrc,
  previewTitle,
  width,
  height,
  code,
  toolHref,
  toolLabel,
}: ShowcaseCardProps) {
  return (
    <article
      id={id}
      className="flex min-w-0 scroll-mt-24 flex-col rounded-xl bg-surface-container-lowest p-6 shadow-sm"
    >
      <div className="mb-4 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <span className="min-w-0 font-mono text-label-sm uppercase tracking-wider text-secondary">
            {suits}
          </span>
          <span className="shrink-0 rounded bg-primary-fixed/30 px-2 py-0.5 font-mono text-body-sm text-primary">
            ID: {moduleId}
          </span>
        </div>
        <h3 className="font-serif text-headline-md text-on-surface">{title}</h3>
        <p className="text-body-sm text-on-surface-variant">{body}</p>
      </div>

      <div className="mb-4 min-w-0 rounded-lg bg-surface-container-low p-4">
        <div className="mb-2 flex items-center justify-between gap-2 pb-2">
          <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            {previewLabel}
          </span>
          <span className="shrink-0 font-mono text-body-sm text-secondary">{previewNote}</span>
        </div>
        <div className="mx-auto w-full max-w-[320px] overflow-hidden">
          <iframe
            src={previewSrc}
            title={previewTitle}
            width={width}
            height={height}
            loading="lazy"
            className="block max-w-full rounded bg-surface-container-lowest shadow-sm"
            style={{ border: 0 }}
          />
        </div>
      </div>

      <div className="mt-auto flex min-w-0 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Embed Code (HTML)
          </span>
          <span className="shrink-0 font-mono text-body-sm text-secondary">
            w:{width}px × h:{height}px
          </span>
        </div>
        <pre className="max-w-full select-all overflow-x-auto whitespace-pre rounded bg-surface-container-high p-3 font-mono text-body-sm leading-relaxed text-on-surface">
          {code}
        </pre>
        <CopyEmbedButton code={code} className="mt-2 w-full" />
        <p className="mt-3 text-body-sm text-on-surface-variant">
          Full-page tool:{" "}
          <Link href={toolHref} className="text-primary hover:underline">
            {toolLabel}
          </Link>
        </p>
      </div>
    </article>
  );
}

const WIDGET_FAQS = [
  {
    q: "Are these astrology widgets free for commercial sites?",
    a: "Yes. Personal blogs, publications, and commercial sites may embed them. Keep the small attribution link under the iframe; that is the only condition of use.",
  },
  {
    q: "Where does the sky data come from?",
    a: "Moon phase, retrograde flags, and related sky facts are computed from the Swiss Ephemeris through the Inner Light API — the same astronomical library used for charts and panchang on this site. Horoscope text is composed from structured reading banks tied to the Moon’s tropical sign and house at noon UTC, not hand-typed each morning.",
  },
  {
    q: "Do widgets track my readers?",
    a: "Embeds are sandboxed iframes. They do not inject third-party ad networks or tracking pixels into the host page. We may see aggregate load counts (referrer host, country, device class) the same way any public URL does; birth dates typed into the Life Path widget stay in the visitor’s browser.",
  },
  {
    q: "Will a widget work on WordPress, Wix, Squarespace, Ghost, or Substack?",
    a: "Yes, anywhere you can paste HTML. Use a Custom HTML / Embed / Code block, paste the iframe snippet, and publish. The widget updates itself; you do not need an API key or build step.",
  },
  {
    q: "Why are the individual /widgets/… URLs noindex?",
    a: "Those routes are the iframe shells meant to sit inside your page. Search engines should index this directory (/widgets), which explains each module and links to the full calculators. That avoids thin duplicate URLs competing with the tools themselves.",
  },
] as const;

export default function WidgetsPage() {
  const moonCode = moonPhaseEmbedCode();
  const horoscopeCode = horoscopeEmbedCode();
  const retrogradesCode = retrogradesEmbedCode();
  const festivalCode = festivalEmbedCode();
  const compatibilityCode = compatibilityEmbedCode();
  const lifePathCode = lifePathEmbedCode();
  const skyStatusCode = skyStatusEmbedCode();

  const hub = pageUrl("/widgets");
  const jsonLd = jsonLdDocument([
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Free Astrology Widgets", path: "/widgets" },
    ]),
    webApplicationJsonLd({
      name: "Inner Light Free Astrology Widgets",
      description:
        "Free HTML iframe astrology widgets for websites: moon phase, daily horoscope, Mercury retrograde, festival countdown, sun-sign compatibility, and Life Path number.",
      url: hub,
    }),
    itemListJsonLd({
      name: "Inner Light embeddable widgets",
      description:
        "Free embeddable astrology and numerology widgets: moon phase, daily horoscope, retrogrades, festivals, compatibility, and Life Path.",
      url: hub,
      items: [
        { name: "Moon Phase", url: `${hub}#moon-phase` },
        { name: "Moon Phase and Mercury Status", url: `${hub}#sky-status` },
        { name: "Daily Horoscope", url: `${hub}#daily-horoscope` },
        { name: "Retrogrades Today", url: `${hub}#retrogrades` },
        { name: "Next Festival", url: `${hub}#next-festival` },
        { name: "Sun Sign Compatibility", url: `${hub}#compatibility` },
        { name: "Life Path Number", url: `${hub}#life-path` },
      ],
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 overflow-x-clip px-4 py-8">
      <JsonLd data={jsonLd} />

      <header className="flex max-w-4xl flex-col gap-3">
        <p className="font-mono text-label-sm uppercase tracking-widest text-primary">
          Free HTML Embed · No Signup
        </p>
        <h1 className="font-serif text-display-lg tracking-tight text-on-surface lg:text-[2.75rem] lg:leading-[3.25rem]">
          Free astrology widgets for your website
        </h1>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant md:text-[1.0625rem] md:leading-7">
          Paste a short HTML iframe into WordPress, Ghost, Substack, Wix, Webflow, or any CMS Custom
          HTML block. Seven modules — moon phase, a combined moon and Mercury status panel, daily horoscope, Mercury retrograde, next festival,
          sun-sign compatibility, and Life Path — update from Swiss Ephemeris sky data each UTC day.
          No API key, no ads inside the embed, no account required. Keep the attribution link under
          the iframe; that is the only license condition.
        </p>
        <ul className="flex flex-wrap items-center gap-2 pt-3">
          {[
            "No Account or API Key",
            "Self-Updating Daily at 00:00 UTC",
            "Zero Ads & Sandboxed Iframes",
            "Custom Query Parameters",
          ].map((label) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded bg-surface-container px-3 py-1 font-mono text-body-sm text-on-surface-variant"
            >
              <span className="text-primary" aria-hidden>
                ✓
              </span>
              {label}
            </li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="embed-guide-heading">
        <div className="rounded-xl bg-surface-container-low p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 pb-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-highest font-mono text-body-sm text-primary"
                aria-hidden
              >
                {"</>"}
              </div>
              <div>
                <h2 id="embed-guide-heading" className="font-serif text-headline-sm text-on-surface">
                  Universal Integration Guide
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Works natively across modern CMSs and static generators without build steps.
                </p>
              </div>
            </div>
            <ul className="flex flex-wrap items-center gap-1.5 font-mono text-body-sm text-secondary">
              {["WordPress", "Webflow", "Wix Embed", "Ghost", "Substack"].map((name) => (
                <li
                  key={name}
                  className="rounded bg-surface-container-lowest px-2.5 py-1 text-on-surface shadow-sm"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <ol className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3">
            <li className="flex flex-col gap-1 rounded-lg bg-surface-container-lowest p-3">
              <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
                Step 01
              </span>
              <span className="text-body-md font-medium text-on-surface">Select &amp; Customize</span>
              <p className="text-body-sm text-on-surface-variant">
                Choose your widget below. Add optional parameters such as{" "}
                <code className="rounded bg-surface-container px-1 font-mono text-body-sm">
                  ?theme=dark
                </code>{" "}
                or{" "}
                <code className="rounded bg-surface-container px-1 font-mono text-body-sm">
                  &amp;sign=scorpio
                </code>
                .
              </p>
            </li>
            <li className="flex flex-col gap-1 rounded-lg bg-surface-container-lowest p-3">
              <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
                Step 02
              </span>
              <span className="text-body-md font-medium text-on-surface">Paste Custom HTML</span>
              <p className="text-body-sm text-on-surface-variant">
                In your editor, add a <em>Custom HTML</em>, <em>Embed</em>, or <em>Code</em> block and
                paste the generated snippet directly.
              </p>
            </li>
            <li className="flex flex-col gap-1 rounded-lg bg-surface-container-lowest p-3">
              <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
                Step 03
              </span>
              <span className="text-body-md font-medium text-on-surface">Instant Live Feed</span>
              <p className="text-body-sm text-on-surface-variant">
                The iframe renders immediately in production. Attribution link remains cleanly framed
                below the computational canvas.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <PageAd slot="upper" />

      <section className="flex min-w-0 flex-col gap-8" aria-labelledby="widgets-directory-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-label-sm uppercase tracking-widest text-secondary">
              Active Syndication Modules
            </p>
            <h2 id="widgets-directory-heading" className="font-serif text-headline-md text-on-surface">
              Calculated Widgets Directory
            </h2>
          </div>
          <p className="hidden shrink-0 font-mono text-body-sm text-secondary sm:block">
            07 MODULES CURRENTLY SERVING REAL-TIME DATA
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
          <ShowcaseCard
            id="sky-status"
            moduleId="sky-status"
            suits="Suits: Astrology Blogs, Wellness Sites & Newsletters"
            title="Moon Phase + Mercury Status Widget"
            body="One compact panel: today's moon phase with illumination, plus whether Mercury is retrograde or direct and the date of its next station. Add ?theme=dark for the dark palette. Full instructions and attribution rules are on the embed guide."
            previewLabel="Live Widget Preview (320px)"
            previewNote="MOON + MERCURY"
            previewSrc="/widgets/sky-status"
            previewTitle="Moon phase and Mercury status by Inner Light"
            width={SKY_STATUS_EMBED.width}
            height={SKY_STATUS_EMBED.height}
            code={skyStatusCode}
            toolHref="/embed"
            toolLabel="Embed guide and live preview"
          />
          <ShowcaseCard
            id="moon-phase"
            moduleId="chandra-kala"
            suits="Suits: Wellness, Lunar & Lifestyle Journals"
            title="Moon Phase Widget"
            body="Shows today's astronomical lunar phase, percentage illumination, and tropical/sidereal solar and lunar positions from Swiss Ephemeris. Ideal for wellness blogs searching for a free moon phase widget for website use."
            previewLabel="Live Widget Preview (320px)"
            previewNote="SANDBOXED IFRAME"
            previewSrc="/widgets/moon-phase"
            previewTitle="Moon phase by Inner Light"
            width={MOON_PHASE_EMBED.width}
            height={MOON_PHASE_EMBED.height}
            code={moonCode}
            toolHref="/learn/moon-sign"
            toolLabel="Moon sign guide"
          />
          <ShowcaseCard
            id="daily-horoscope"
            moduleId="daily-horoscope"
            suits="Suits: Lifestyle & Astrology Columns"
            title="Daily Horoscope Widget"
            body="Concise daily insight for all 12 signs with Love, Career, Wealth, and Vitality notes. Pin a sign with ?sign=scorpio or leave the dropdown for readers. Pairs with our full daily horoscope pages."
            previewLabel="Live Widget Preview (320px)"
            previewNote="EXPANDED FORMAT"
            previewSrc="/widgets/horoscope?sign=aries"
            previewTitle="Aries horoscope by Inner Light"
            width={HOROSCOPE_EMBED.width}
            height={HOROSCOPE_EMBED.height}
            code={horoscopeCode}
            toolHref="/astrology/horoscope"
            toolLabel="Today's horoscope"
          />
        </div>

        <PageAd slot="middle" />

        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
          <ShowcaseCard
            id="retrogrades"
            moduleId="retrogrades"
            suits="Suits: Transit Trackers & Astrological Portals"
            title="Mercury Retrograde & Planets Widget"
            body="Flags whether Mercury is retrograde and lists every planet in apparent reverse motion for the UTC day — a free Mercury retrograde widget for blogs that cover transits."
            previewLabel="Live Widget Preview (320px)"
            previewNote="REAL-TIME GRAHAS"
            previewSrc="/widgets/retrogrades"
            previewTitle="Retrogrades today by Inner Light"
            width={RETROGRADES_EMBED.width}
            height={RETROGRADES_EMBED.height}
            code={retrogradesCode}
            toolHref="/astrology/transit-calendar"
            toolLabel="Transit calendar"
          />
          <ShowcaseCard
            id="next-festival"
            moduleId="festival-parva"
            suits="Suits: Cultural, Vedic & Festival Calendars"
            title="Next Festival Countdown Widget"
            body="Computes the next major Hindu festival with Gregorian date, tithi observance, and countdown. Pin Diwali or Maha Shivaratri with ?festival=diwali. Built for Vedic calendar and festival sites."
            previewLabel="Live Widget Preview (320px)"
            previewNote="CALENDAR SYNC"
            previewSrc="/widgets/festival"
            previewTitle="Next festival by Inner Light"
            width={FESTIVAL_EMBED.width}
            height={FESTIVAL_EMBED.height}
            code={festivalCode}
            toolHref="/festivals"
            toolLabel="Festival guides"
          />
          <ShowcaseCard
            id="compatibility"
            moduleId="synastry-pair"
            suits="Suits: Relationship & Dating Articles"
            title="Sun Sign Compatibility Widget"
            body="Interactive dual-sign selector with element, modality, and synthesis. Prefill with ?a=aries&b=leo. For deeper charts, send readers to the full Synastry and Love Calculator tools."
            previewLabel="Live Widget Preview (320px)"
            previewNote="INTERACTIVE SELECTOR"
            previewSrc="/widgets/compatibility?a=aries&b=taurus"
            previewTitle="Aries and Taurus compatibility by Inner Light"
            width={COMPATIBILITY_EMBED.width}
            height={COMPATIBILITY_EMBED.height}
            code={compatibilityCode}
            toolHref="/astrology/synastry"
            toolLabel="Synastry calculator"
          />
          <ShowcaseCard
            id="life-path"
            moduleId="life-path"
            suits="Suits: Numerology & Self-Discovery Portals"
            title="Life Path Number Widget"
            body="Pythagorean Life Path (Bhagyank) from birth date, computed entirely in the visitor's browser — dates never leave their device. Embed on numerology landing pages or link to the full Life Path calculator."
            previewLabel="Live Widget Preview (320px)"
            previewNote="CLIENT COMPUTATION"
            previewSrc="/widgets/life-path"
            previewTitle="Life Path number by Inner Light"
            width={LIFE_PATH_EMBED.width}
            height={LIFE_PATH_EMBED.height}
            code={lifePathCode}
            toolHref="/numerology/life-path-calculator"
            toolLabel="Life Path calculator"
          />
        </div>
      </section>

      <section aria-labelledby="widget-options-heading">
        <div className="min-w-0 rounded-xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col gap-1">
            <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">
              Query Parameters &amp; URL Configuration
            </p>
            <h2 id="widget-options-heading" className="font-serif text-headline-md text-on-surface">
              Customization Options
            </h2>
            <p className="max-w-2xl text-body-md text-on-surface-variant">
              Append these query parameters to any{" "}
              <code className="rounded bg-surface-container px-1 py-0.5 font-mono text-body-sm">
                iframe src
              </code>{" "}
              URL to customize presentation, pin signs, or blend seamlessly into your color scheme.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left font-mono text-body-sm">
              <thead>
                <tr className="bg-surface-container-low font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
                  <th className="px-4 py-2 font-semibold">Parameter</th>
                  <th className="px-4 py-2 font-semibold">Supported Values</th>
                  <th className="px-4 py-2 font-semibold">Target Widgets &amp; Operational Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                <tr className="align-top transition-colors hover:bg-surface-container-low/40">
                  <td className="px-4 py-3 font-bold text-primary">theme</td>
                  <td className="px-4 py-3 text-on-surface">
                    <span className="rounded bg-surface-container px-2 py-0.5 text-body-sm">
                      light
                    </span>
                    <span className="ml-1 rounded bg-surface-container px-2 py-0.5 text-body-sm">
                      dark
                    </span>
                  </td>
                  <td className="px-4 py-3 font-sans text-body-sm text-on-surface-variant">
                    Universal to all widgets. Defaults to{" "}
                    <code className="font-mono text-body-sm">light</code>. Any unspecified or invalid
                    value safely falls back to light.
                  </td>
                </tr>
                <tr className="align-top transition-colors hover:bg-surface-container-low/40">
                  <td className="px-4 py-3 font-bold text-primary">sign</td>
                  <td className="px-4 py-3 font-mono text-body-sm text-on-surface">aries … pisces</td>
                  <td className="px-4 py-3 font-sans text-body-sm text-on-surface-variant">
                    <strong>Horoscope only.</strong> A valid zodiac slug locks the widget into that
                    single sign (hiding user dropdown). Missing or unrecognized values default to
                    Aries with the full interactive selector shown.
                  </td>
                </tr>
                <tr className="align-top transition-colors hover:bg-surface-container-low/40">
                  <td className="px-4 py-3 font-bold text-primary">festival</td>
                  <td className="px-4 py-3 font-mono text-body-sm text-on-surface">[guide-slug]</td>
                  <td className="px-4 py-3 font-sans text-body-sm text-on-surface-variant">
                    <strong>Festival only.</strong> Pins countdown to a designated event (e.g.{" "}
                    <code className="font-mono text-body-sm">diwali</code>,{" "}
                    <code className="font-mono text-body-sm">maha-shivaratri</code>). Unknown slugs
                    gracefully fall back to the next imminent festival.
                  </td>
                </tr>
                <tr className="align-top transition-colors hover:bg-surface-container-low/40">
                  <td className="px-4 py-3 font-bold text-primary">a, b</td>
                  <td className="px-4 py-3 font-mono text-body-sm text-on-surface">aries … pisces</td>
                  <td className="px-4 py-3 font-sans text-body-sm text-on-surface-variant">
                    <strong>Compatibility only.</strong> Prefills Sign A and Sign B pair comparison.
                    Defaults to{" "}
                    <code className="font-mono text-body-sm">a=aries&amp;b=taurus</code>. The
                    full-page attribution link automatically maintains canonical pair sequencing.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <PageAd slot="lower" />

      <section id="how-data-works" aria-labelledby="widget-method-heading" className="scroll-mt-24">
        <div className="rounded-xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
          <h2 id="widget-method-heading" className="font-serif text-headline-md text-on-surface">
            How widget sky data is calculated
          </h2>
          <div className="mt-4 max-w-3xl space-y-3 text-body-md leading-relaxed text-on-surface-variant">
            <p>
              Moon phase, illumination, and retrograde flags come from the{" "}
              <a
                href="https://www.astro.com/swisseph/"
                className="text-primary hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                Swiss Ephemeris
              </a>{" "}
              (Astrodienst), the same high-precision planetary library used for Inner Light Kundli,
              natal charts, and panchang. Positions are evaluated for the UTC civil day so every
              embed worldwide shows a consistent snapshot until the next 00:00 UTC refresh.
            </p>
            <p>
              Horoscope copy is assembled from structured reading banks keyed to the Moon&apos;s
              tropical sign and house at noon UTC — not a human rewrite each morning. Festival dates
              follow the same tithi / astronomical rules as our{" "}
              <Link href="/festivals" className="text-primary hover:underline">
                festival guides
              </Link>
              . Life Path digits use classical Pythagorean reduction (master numbers 11, 22, 33
              retained) entirely in the browser.
            </p>
            <p>
              These widgets are editorial tools, not predictive guarantees. For full birth-data
              charts use the{" "}
              <Link href="/astrology/birth-chart" className="text-primary hover:underline">
                Vedic birth chart
              </Link>{" "}
              or{" "}
              <Link href="/astrology/western-natal-chart" className="text-primary hover:underline">
                Western natal chart
              </Link>{" "}
              calculators.
            </p>
          </div>
        </div>
      </section>

      <section id="cms-install" aria-labelledby="cms-install-heading" className="scroll-mt-24">
        <div className="rounded-xl bg-surface-container-low p-6 shadow-sm sm:p-8">
          <h2 id="cms-install-heading" className="font-serif text-headline-md text-on-surface">
            Install on WordPress, Ghost, Substack, Wix, and Webflow
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <li className="rounded-lg bg-surface-container-lowest p-4">
              <h3 className="text-body-md font-semibold text-on-surface">WordPress</h3>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                In the block editor, add a Custom HTML block, paste the iframe snippet, and update.
                Classic editor: switch to Text/HTML mode and paste. Works with most page builders
                that expose a raw HTML widget.
              </p>
            </li>
            <li className="rounded-lg bg-surface-container-lowest p-4">
              <h3 className="text-body-md font-semibold text-on-surface">Ghost &amp; Substack</h3>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                Ghost: insert an HTML card. Substack: use the embed / HTML option in the post editor
                (availability depends on your plan). Keep width responsive; the default snippets use
                a fixed preview width that still fits mobile sidebars.
              </p>
            </li>
            <li className="rounded-lg bg-surface-container-lowest p-4">
              <h3 className="text-body-md font-semibold text-on-surface">Wix &amp; Squarespace</h3>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                Add an Embed / Code / HTML iframe element, paste the snippet, and publish. If the
                host strips iframes in a blog post, place the widget on a page that allows embeds.
              </p>
            </li>
            <li className="rounded-lg bg-surface-container-lowest p-4">
              <h3 className="text-body-md font-semibold text-on-surface">Webflow &amp; static sites</h3>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                Drop an Embed element (Webflow) or paste into your template (Astro, Hugo, Next.js).
                No npm package and no CORS setup — the iframe loads from inner-light.live.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section id="widget-faq" aria-labelledby="widget-faq-heading" className="scroll-mt-24">
        <h2 id="widget-faq-heading" className="font-serif text-headline-md text-on-surface">
          Astrology widget FAQ
        </h2>
        <dl className="mt-4 divide-y divide-surface-container rounded-xl bg-surface-container-lowest shadow-sm">
          {WIDGET_FAQS.map((item) => (
            <div key={item.q} className="px-5 py-4 sm:px-6">
              <dt className="text-body-md font-semibold text-on-surface">{item.q}</dt>
              <dd className="mt-1.5 text-body-sm leading-relaxed text-on-surface-variant">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="widget-standards-heading">
        <h2 id="widget-standards-heading" className="sr-only">
          Editorial standards
        </h2>
        <div className="rounded-xl bg-surface-container-high p-6 sm:p-8">
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-4">
            <li className="flex flex-col gap-1">
              <span className="text-body-md font-semibold text-on-surface">
                High-precision ephemeris
              </span>
              <p className="text-body-sm text-on-surface-variant">
                Planetary longitudes and phases use Swiss Ephemeris — the same library powering
                Inner Light charts and panchang.
              </p>
            </li>
            <li className="flex flex-col gap-1">
              <span className="text-body-md font-semibold text-on-surface">Fast embed loading</span>
              <p className="text-body-sm text-on-surface-variant">
                Lightweight iframe panels with no render-blocking third-party scripts inside the embed
                surface.
              </p>
            </li>
            <li className="flex flex-col gap-1">
              <span className="text-body-md font-semibold text-on-surface">Zero ads in embeds</span>
              <p className="text-body-sm text-on-surface-variant">
                No tracking pixels or ad networks injected into your readers&apos; viewports via these
                widgets.
              </p>
            </li>
            <li className="flex flex-col gap-1">
              <span className="text-body-md font-semibold text-on-surface">Free with attribution</span>
              <p className="text-body-sm text-on-surface-variant">
                Syndication widgets remain free. Keep the included credit link below the iframe to
                retain access.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <RelatedLinks
        title="Related tools and guides"
        exclude="/widgets"
        links={[
          { href: "/embed", label: "Embed the moon + Mercury widget" },
          { href: "/astrology/2027-calendar", label: "2027 astrology calendar" },
          { href: "/astrology/horoscope", label: "Today's horoscope" },
          { href: "/astrology/synastry", label: "Synastry calculator" },
          { href: "/numerology/life-path-calculator", label: "Life Path calculator" },
          { href: "/festivals", label: "Festival guides" },
          { href: "/astrology/transit-calendar", label: "Transit calendar" },
          { href: "/panchang", label: "Daily panchang" },
          { href: "/learn", label: "Learn Vedic astrology" },
          { href: "/love-calculator", label: "Love calculator" },
        ]}
      />
    </main>
  );
}
