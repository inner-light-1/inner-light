import type { Metadata } from "next";
import Link from "next/link";

import { PageFaq } from "@/features/content/components/PageFaq";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import { SkyStatusEmbedBuilder } from "@/features/widgets/SkyStatusEmbedBuilder";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import {
  articleJsonLd,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  jsonLdDocument,
  pageUrl,
  type FaqItem,
} from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { AUTHOR_ABOUT_PATH, AUTHOR_NAME } from "@/shared/config/author";

const PUBLISHED = "2026-12-05";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embed the Moon Phase and Mercury Retrograde Widget",
    description:
      "Copy-paste iframe that shows today’s moon phase and whether Mercury is retrograde or direct, with the next station date. Free for any website with a credit link to Inner Light.",
    canonical: "/embed",
    ogType: "article",
  });
}

const FAQS: FaqItem[] = [
  {
    question: "Is the sky status widget free?",
    answer:
      "Yes. It is free for personal, editorial and commercial sites, with no account and no API key. The only condition is that the credit link to Inner Light stays visible under the iframe.",
  },
  {
    question: "How often does the widget update?",
    answer:
      "The moon phase is a noon-UTC snapshot that refreshes once per UTC day, the same snapshot used on the Inner Light moon phase page. Mercury’s status follows the station dates in the Inner Light sky calendar, so it changes only when Mercury stations retrograde or direct.",
  },
  {
    question: "Where does the Mercury retrograde data come from?",
    answer:
      "Station dates are computed with the Swiss Ephemeris (geocentric, apparent, tropical) and stored in a UTC sky calendar covering 2026 to 2028. The widget reads that calendar, so it matches the retrogrades page and the 2027 astrology calendar.",
  },
  {
    question: "Which time zone are the station times in?",
    answer:
      "UTC. A station near midnight can fall on a different calendar date for your readers. The 2027 astrology calendar lists US Eastern, US Pacific, UK and Australian Eastern times for every 2027 station.",
  },
  {
    question: "Can I change the size or colors?",
    answer:
      "You can change the iframe width, and the widget reflows down to narrow sidebars. Choose the light parchment theme or add ?theme=dark for the charcoal theme. Do not crop the iframe or hide the credit link.",
  },
  {
    question: "Why is the widget URL not in Google’s index?",
    answer:
      "The /widgets/sky-status address is the iframe body and is marked noindex on purpose. This /embed page is the indexable explanation, and /widgets is the directory of all Inner Light widgets.",
  },
];

const STEPS = [
  {
    title: "Pick a theme",
    body: "Use the preview above to choose the parchment (light) or charcoal (dark) theme. The code below the preview updates to match.",
  },
  {
    title: "Copy the snippet",
    body: "Press Copy embed code. The snippet is two lines: the iframe, and the credit link that sits directly under it.",
  },
  {
    title: "Paste it as HTML",
    body: "In WordPress, Ghost, Webflow, Wix, Squarespace or a static template, add a Custom HTML or Embed block and paste the snippet. Publish, and the widget updates itself.",
  },
];

const RULES = [
  "Keep the credit link under the iframe, visible and clickable. It is a normal link, so do not add nofollow or sponsored attributes.",
  "Do not crop, overlay, hide or restyle the credit link, and do not remove the iframe’s own “Powered by Inner Light” line.",
  "Do not present the widget’s moon phase or Mercury dates as your own calculation. You may describe them as “from Inner Light”.",
  "One credit link per page is enough when you place the same widget more than once.",
  "Do not frame the widget inside a page that is misleading, unlawful or built to imitate Inner Light.",
  "If you cannot keep the credit link, link to inner-light.live somewhere on the same page instead, or do not use the widget.",
];

export default function EmbedPage() {
  const canonical = pageUrl("/embed");
  const jsonLd = jsonLdDocument([
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Embed the sky status widget", path: "/embed" },
    ]),
    articleJsonLd({
      headline: "Embed the moon phase and Mercury retrograde widget",
      description:
        "How to embed the Inner Light moon phase and Mercury status widget: copy-paste iframe, live preview, attribution rules and data sources.",
      url: canonical,
      datePublished: PUBLISHED,
    }),
    faqPageJsonLd(FAQS),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 overflow-x-clip px-4 py-8">
      <JsonLd data={jsonLd} />

      <header className="flex max-w-4xl flex-col gap-3">
        <p className="font-mono text-label-sm uppercase tracking-widest text-primary">
          Free HTML embed · No signup
        </p>
        <h1 className="font-serif text-display-lg tracking-tight text-on-surface lg:text-[2.75rem] lg:leading-[3.25rem]">
          Embed the moon phase and Mercury retrograde widget
        </h1>
        <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant md:text-[1.0625rem] md:leading-7">
          One small iframe that shows today’s moon phase and whether Mercury is retrograde or
          direct, plus the date of Mercury’s next station. Paste it into any page that accepts HTML.
          There is no API key and no ads inside the embed. The only condition is a credit link back
          to Inner Light.
        </p>
        <p className="font-mono text-body-sm text-secondary">
          By{" "}
          <Link href={AUTHOR_ABOUT_PATH} className="text-primary hover:underline">
            {AUTHOR_NAME}
          </Link>
          , Inner Light · Published 5 December 2026
        </p>
      </header>

      <section aria-labelledby="embed-builder-heading" className="flex flex-col gap-4">
        <h2 id="embed-builder-heading" className="font-serif text-headline-md text-on-surface">
          Live preview and embed code
        </h2>
        <SkyStatusEmbedBuilder />
      </section>

      <section aria-labelledby="embed-steps-heading" className="flex flex-col gap-4">
        <h2 id="embed-steps-heading" className="font-serif text-headline-md text-on-surface">
          How to embed it in three steps
        </h2>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-1 rounded-xl bg-surface-container-low p-4 shadow-sm"
            >
              <span className="font-mono text-label-sm uppercase tracking-wider text-primary">
                Step {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-body-md font-medium text-on-surface">{step.title}</span>
              <p className="text-body-sm text-on-surface-variant">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="embed-shows-heading">
        <div className="rounded-xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
          <h2 id="embed-shows-heading" className="font-serif text-headline-md text-on-surface">
            What the widget shows
          </h2>
          <div className="mt-4 max-w-3xl space-y-3 text-body-md leading-relaxed text-on-surface-variant">
            <p>
              The top half is the current moon phase with its illumination percentage and the Moon
              and Sun signs. It uses the same noon-UTC snapshot as the{" "}
              <Link href="/astrology/moon-phase" className="text-primary hover:underline">
                Inner Light moon phase page
              </Link>
              , so the two never disagree.
            </p>
            <p>
              The bottom half says whether Mercury is <strong>Retrograde</strong> or{" "}
              <strong>Direct</strong> and gives the next station: the UTC date and time Mercury
              turns retrograde or direct, with its sign and degree. The dates come from the same
              sky calendar behind the{" "}
              <Link href="/astrology/retrogrades-today" className="text-primary hover:underline">
                retrogrades today
              </Link>{" "}
              page and the{" "}
              <Link href="/astrology/2027-calendar" className="text-primary hover:underline">
                2027 astrology calendar
              </Link>
              .
            </p>
            <p>
              Positions are computed with the{" "}
              <a
                href="https://www.astro.com/swisseph/"
                className="text-primary hover:underline"
                rel="noopener noreferrer"
                target="_blank"
              >
                Swiss Ephemeris
              </a>
              . The widget is a reference for reading and reflection, not a prediction. See the{" "}
              <Link href="/methodology" className="text-primary hover:underline">
                methodology
              </Link>{" "}
              for how Inner Light calculates its sky data.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="embed-rules-heading">
        <div className="rounded-xl bg-surface-container-low p-6 shadow-sm sm:p-8">
          <h2 id="embed-rules-heading" className="font-serif text-headline-md text-on-surface">
            Attribution rules
          </h2>
          <p className="mt-2 max-w-3xl text-body-md text-on-surface-variant">
            The widget is free in exchange for a link. Using it means you agree to these rules.
          </p>
          <ul className="mt-4 grid max-w-4xl list-disc gap-2 pl-5 text-body-md leading-relaxed text-on-surface-variant">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-body-sm text-on-surface-variant">
            The snippet’s credit link carries{" "}
            <code className="rounded bg-surface-container px-1 font-mono text-body-sm">
              utm_source=widget
            </code>{" "}
            parameters so Inner Light can count referrals. Leave them in place.
          </p>
        </div>
      </section>

      <section aria-labelledby="embed-more-heading">
        <div className="rounded-xl bg-surface-container-lowest p-6 shadow-sm sm:p-8">
          <h2 id="embed-more-heading" className="font-serif text-headline-md text-on-surface">
            More Inner Light widgets and calendars
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 text-body-md md:grid-cols-2">
            <li>
              <Link href="/widgets" className="font-medium text-primary hover:underline">
                All free astrology widgets
              </Link>
              <p className="text-body-sm text-on-surface-variant">
                Moon phase, daily horoscope, retrogrades, festival countdown, compatibility and Life
                Path, each with its own embed code.
              </p>
            </li>
            <li>
              <Link
                href="/astrology/2027-calendar"
                className="font-medium text-primary hover:underline"
              >
                2027 astrology calendar
              </Link>
              <p className="text-body-sm text-on-surface-variant">
                Every 2027 retrograde station, new and full moon and eclipse, with a free .ics
                download.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <PageFaq heading="Embed FAQ" items={FAQS} includeJsonLd={false} headingId="embed-faq-heading" />

      <RelatedLinks
        title="Related tools and guides"
        exclude="/embed"
        links={[
          { href: "/widgets", label: "Free astrology widgets" },
          { href: "/astrology/2027-calendar", label: "2027 astrology calendar" },
          { href: "/astrology/retrogrades-today", label: "Retrogrades today" },
          { href: "/astrology/moon-phase", label: "Moon phase today" },
          { href: "/astrology/transit-calendar", label: "Transit calendar" },
        ]}
      />
    </main>
  );
}
