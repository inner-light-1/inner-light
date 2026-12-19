import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import {
  TROPICAL_SIGN_SLUGS,
  isTropicalSignSlug,
  signKeyFromTropicalSlug,
} from "@/features/daily/signSlugs";
import {
  HOROSCOPE_PERIODS,
  isHoroscopeGuide,
  isHoroscopePeriod,
  isHoroscopeSection,
  utcMonthLabel,
  utcWeekLabel,
} from "@/features/horoscope/dates";
import { CoreEnrichment } from "@/features/content/recoveryEnrichment/CoreEnrichment";
import { getCoreEnrichment } from "@/features/content/recoveryEnrichment/registry";
import { HoroscopeReadingView } from "@/features/horoscope/HoroscopeReadingView";
import { loadComposedDaily, loadHoroscopeReading } from "@/features/horoscope/loadReading";
import { dayHoroscopeMeta } from "@/features/horoscope/metadata";
import { horoscopePath, signProfilePath } from "@/features/horoscope/paths";
import { skyTiedMetaFromReading } from "@/lib/horoscope/metadata";
import { fitTitle } from "@/lib/seo/fitTitle";
import { horoscopeFallbackMetadata } from "@/lib/seo/fallbackMetadata";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { renderIsrPage } from "@/shared/api/isrPage";
import { SIGNS } from "@/shared/i18n/labels";
import { todayUtcDate } from "@/features/sky/lib/today";

type SectionPageProps = {
  params: Promise<{ sign: string; section: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  // Guide sections 301 to /astrology/signs/[sign] via next.config — do not SSG them.
  return TROPICAL_SIGN_SLUGS.flatMap((sign) =>
    HOROSCOPE_PERIODS.filter((section) => section !== "today").map((section) => ({
      sign,
      section,
    })),
  );
}

function signName(sign: string): string | null {
  if (!isTropicalSignSlug(sign)) return null;
  const key = signKeyFromTropicalSlug(sign);
  return key ? SIGNS[key].english : null;
}

export async function generateMetadata({ params: paramsPromise }: SectionPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign) || !isHoroscopeSection(params.section)) {
    return horoscopeFallbackMetadata();
  }
  const sign = params.sign;
  const name = signName(sign);
  if (!name) return horoscopeFallbackMetadata();
  const today = todayUtcDate();

  if (
    params.section === "today" ||
    params.section === "yesterday" ||
    params.section === "tomorrow"
  ) {
    // Yesterday/tomorrow stay live with noindex; canonical is always the today URL
    // (pageMetadata also rewrites day variants → today at the shared helper).
    const todayCanonical = horoscopePath(sign);
    const composed = await loadComposedDaily(sign, params.section);
    if (composed) {
      const meta = skyTiedMetaFromReading(composed, params.section);
      return pageMetadata({
        title: meta.title,
        description: meta.description,
        canonical: todayCanonical,
        ogType: "article",
        noindex: params.section !== "today",
        includePortraitOg: true,
      });
    }
    const meta = dayHoroscopeMeta(name, params.section, today);
    return pageMetadata({
      title: meta.title,
      description: meta.description,
      canonical: todayCanonical,
      ogType: "article",
      noindex: params.section !== "today",
      includePortraitOg: true,
    });
  }

  if (isHoroscopeGuide(params.section)) {
    // Redirect target metadata (next.config 301); keep canonical on the profile.
    return pageMetadata({
      title: `${name} sign profile`,
      description: `${name} personality, friendship, lifestyle, and spirituality.`,
      canonical: signProfilePath(sign),
      ogType: "article",
    });
  }

  if (params.section === "weekly") {
    const range = utcWeekLabel(today);
    // Match GSC queries like "virgo weekly horoscope" / "sagittarius weekly horoscope".
    return pageMetadata({
      title: { absolute: fitTitle(`${name} Weekly Horoscope — ${range}`) },
      description: `${name} weekly horoscope for ${range}: love, work, money and wellbeing, tied to the Moon’s sign and the week’s sky.`,
      canonical: horoscopePath(sign, "weekly"),
      ogType: "article",
      includePortraitOg: true,
    });
  }

  const month = utcMonthLabel(today);
  return pageMetadata({
    title: { absolute: fitTitle(`${name} Monthly Horoscope — ${month}`) },
    description: `${name} monthly horoscope for ${month}: the slower themes of the month in plain language.`,
    canonical: horoscopePath(sign, "monthly"),
    ogType: "article",
    includePortraitOg: true,
  });
}

export default async function HoroscopeSectionPage({ params: paramsPromise }: SectionPageProps) {
  const params = await paramsPromise;
  if (!isTropicalSignSlug(params.sign) || !isHoroscopeSection(params.section)) notFound();

  if (params.section === "today") {
    permanentRedirect(horoscopePath(params.sign));
  }

  if (isHoroscopeGuide(params.section)) {
    permanentRedirect(signProfilePath(params.sign));
  }

  if (!isHoroscopePeriod(params.section)) notFound();
  const sign = params.sign;
  const section = params.section;
  const enrichment = getCoreEnrichment(horoscopePath(sign, section));
  return renderIsrPage(async () => {
    const loaded = await loadHoroscopeReading(sign, section);
    return (
      <>
        <HoroscopeReadingView slug={sign} period={section} loaded={loaded} />
        {enrichment ? <CoreEnrichment content={enrichment} /> : null}
      </>
    );
  });
}
