import type { Metadata } from "next";
import { Suspense } from "react";

import { listBlogMeta } from "@/features/blog/posts";
import { HomeCoreTopics } from "@/features/marketing/components/HomeCoreTopics";
import { HomeHero } from "@/features/marketing/components/HomeHero";
import { WesternSkyStrip } from "@/features/sky/components/WesternSkyStrip";
import { HomeLatestPosts } from "@/features/marketing/components/HomeLatestPosts";
import { HomeSignScroller } from "@/features/marketing/components/HomeSignScroller";
import { NewsletterBox } from "@/features/marketing/components/NewsletterBox";
import { ThisWeekInTheSky } from "@/features/marketing/components/ThisWeekInTheSky";
import { ToolDirectory } from "@/features/marketing/components/ToolDirectory";
import { nextSkyEventCards } from "@/features/sky/lib/skyEvents";
import { PageFaq } from "@/features/content/components/PageFaq";
import { HOME_FAQS } from "@/features/content/lib/toolFaqs";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { homeJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { PageAd } from "@/shared/components/PageAd";
import { SkeletonCard } from "@/shared/components/Skeletons";
import { NavigationProgress } from "@/shared/components/NavigationProgress";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: {
      absolute: "Birth Chart, Daily Horoscope & Numerology | Inner Light",
    },
    description:
      "Free Western and Vedic birth chart calculator, daily horoscopes for all 12 signs, moon phase, Mercury retrograde dates, panchang and numerology, calculated from your date, time and place.",
    canonical: "/",
  });
}

function SignScrollerFallback() {
  return (
    <div className="sign-grid" aria-busy="true">
      {Array.from({ length: 8 }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [skyCards, latestPosts] = await Promise.all([
    Promise.resolve(nextSkyEventCards(3)),
    Promise.resolve(listBlogMeta().slice(0, 3)),
  ]);
  return (
    <main className="min-h-screen w-full bg-surface">
      <NavigationProgress />
      <JsonLd data={homeJsonLd(HOME_FAQS)} />
      <div className="shell-container space-y-10 pb-10 pt-6 md:space-y-12">
        <div className="space-y-4">
          {/* Hero first: Newsreader H1 is the LCP candidate; sky strip must not block it. */}
          <HomeHero />
          <Suspense
            fallback={
              <p className="font-body-sm text-body-sm text-ink-secondary">Loading today’s sky…</p>
            }
          >
            <WesternSkyStrip />
          </Suspense>
        </div>
        <PageAd slot="upper" />
        <Suspense fallback={<SignScrollerFallback />}>
          <HomeSignScroller />
        </Suspense>
        <ThisWeekInTheSky events={skyCards} />
        <ToolDirectory />
        <HomeCoreTopics />
        <PageAd slot="middle" />
        <HomeLatestPosts posts={latestPosts} />
        <PageFaq items={HOME_FAQS} includeJsonLd={false} />
        <NewsletterBox
          heading="Daily horoscope in your inbox"
          body="Get a short daily horoscope note, moon phase updates and Mercury retrograde reminders. Free, plain language, no spam."
        />
        <PageAd slot="lower" />
      </div>
    </main>
  );
}
