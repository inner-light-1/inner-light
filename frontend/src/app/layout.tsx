// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

import { QueryProvider } from "@/shared/api/QueryProvider";
import { buildSha } from "@/lib/buildInfo";
import { OG_LOCALE, OG_LOCALE_ALTERNATE } from "@/lib/seo/pageMetadata";
import { ADS_ENABLED } from "@/shared/config/ads";
import { AUTHOR_ABOUT_PATH, AUTHOR_NAME } from "@/shared/config/author";
import { BRAND_ASSETS } from "@/shared/config/brandAssets";
import { site } from "@/shared/config/site";
import { ConditionalSiteExtras } from "@/features/marketing/components/ConditionalSiteExtras";
import { SiteFooter } from "@/features/marketing/components/SiteFooter";
import { SiteFooterGate } from "@/features/marketing/components/SiteFooterGate";
import { SiteHeaderBlock } from "@/features/marketing/components/SiteHeaderBlock";
import { SiteHeaderGate } from "@/features/marketing/components/SiteHeaderGate";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { jsonLdDocument, personJsonLd, webSiteJsonLd } from "@/lib/seo/jsonld";
import { MicrosoftClarity } from "@/lib/monitoring/MicrosoftClarity";
import { initSentry } from "@/lib/monitoring/sentry";
import { SiteMotion } from "@/shared/components/SiteMotion";

import "./globals.css";

initSentry();

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

/** Display face for H1 / LCP text — self-hosted via next/font, preloaded. */
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const sharingImage = {
  url: BRAND_ASSETS.ogImage.src,
  width: BRAND_ASSETS.ogImage.width,
  height: BRAND_ASSETS.ogImage.height,
  alt: site.name,
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: AUTHOR_NAME, url: `${site.url}${AUTHOR_ABOUT_PATH}` }],
  creator: AUTHOR_NAME,
  publisher: site.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: [...BRAND_ASSETS.icons.icon],
    apple: [...BRAND_ASSETS.icons.apple],
  },
  manifest: BRAND_ASSETS.manifest,
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "p:domain_verify": "6f546d4c315793efbadee965f807533d",
    "google-adsense-account": "ca-pub-7423227384324601",
    build: buildSha(),
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: OG_LOCALE,
    alternateLocale: [...OG_LOCALE_ALTERNATE],
    url: site.url,
    title: site.name,
    description: site.description,
    images: [sharingImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: [sharingImage],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        <JsonLd data={jsonLdDocument([webSiteJsonLd(), personJsonLd()])} />
        {ADS_ENABLED ? (
          <Script
            id="adsense-script"
            strategy="lazyOnload"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7423227384324601"
            crossOrigin="anonymous"
          />
        ) : null}

        <SiteHeaderGate>
          <SiteHeaderBlock />
        </SiteHeaderGate>
        <div id="main-content" tabIndex={-1} className="outline-none">
          <QueryProvider>{children}</QueryProvider>
        </div>
        <SiteFooterGate>
          <SiteFooter />
        </SiteFooterGate>
        <ConditionalSiteExtras />
        <SiteMotion />
        <MicrosoftClarity />
      </body>
    </html>
  );
}
