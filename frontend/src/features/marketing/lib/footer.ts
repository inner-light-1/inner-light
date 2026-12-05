// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { NavLink } from "@/features/marketing/lib/nav";
import {
  ABHIJIT_HREF,
  BLOG_HREF,
  CHOGHADIYA_HREF,
  FESTIVALS_HREF,
  LEARN_HREF,
  CHALDEAN_HREF,
  LIFE_PATH_HREF,
  NUMEROLOGY_HREF,
  PANCHANG_HREF,
  RAHU_KAAL_HREF,
} from "@/features/marketing/lib/nav";
import { BRAND_SOCIAL_PROFILES } from "@/shared/config/brandSocial";

export type FooterSection = {
  id: string;
  title: string;
  links: NavLink[];
};

export type FooterSocialLink = {
  id: "instagram" | "facebook" | "youtube" | "threads" | "email";
  label: string;
  href: string;
  external: boolean;
};

/** Short line under the Inner Light heading. */
export const FOOTER_TAGLINE =
  "A quiet reference for Vedic and Western astrology and numerology. Ancient astronomical knowledge presented through modern scientific & computational clarity.";

export const FOOTER_SOCIAL: FooterSocialLink[] = [
  ...BRAND_SOCIAL_PROFILES.map((profile) => ({
    id: profile.id,
    label: profile.label,
    href: profile.href,
    external: true as const,
  })),
  {
    id: "email",
    label: "Email",
    href: "mailto:support@inner-light.live",
    external: false,
  },
];

/** Western tools first; Vedic tools kept after. */
export const FOOTER_ASTROLOGY: NavLink[] = [
  { href: "/astrology/western-natal-chart", label: "Natal Chart" },
  { href: "/astrology/sun-sign-calculator", label: "Sun Sign" },
  { href: "/astrology/compatibility", label: "Zodiac Compatibility" },
  { href: "/astrology/synastry", label: "Synastry" },
  { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
  { href: "/astrology/moon-sign-calculator", label: "Moon Sign" },
  { href: "/astrology/ascendant-calculator", label: "Ascendant" },
  { href: "/astrology/navamsha-chart", label: "Navamsha" },
  { href: "/astrology/dasha", label: "Dasha" },
];

/** Separate Horoscopes column — do not merge into Astrology. */
export const FOOTER_HOROSCOPES: NavLink[] = [
  { href: "/astrology/moon-phase", label: "Moon Phase" },
  { href: "/astrology/retrogrades-today", label: "Retrogrades Today" },
  { href: "/astrology/transit-calendar", label: "Transit calendar 2026-2028" },
  { href: "/astrology/horoscope", label: "Daily Horoscope" },
  { href: "/astrology/horoscope#tomorrow", label: "Tomorrow's Horoscope" },
  { href: "/astrology/horoscope#weekly", label: "Weekly Horoscope" },
  { href: "/astrology/horoscope#monthly", label: "Monthly Horoscope" },
  { href: "/astrology/horoscope#love", label: "Love Horoscope" },
  { href: "/astrology/horoscope#career", label: "Career Horoscope" },
];

export const FOOTER_PANCHANG_NUMEROLOGY: NavLink[] = [
  { href: PANCHANG_HREF, label: "Panchang" },
  { href: CHOGHADIYA_HREF, label: "Choghadiya" },
  { href: RAHU_KAAL_HREF, label: "Rahu Kaal" },
  { href: ABHIJIT_HREF, label: "Abhijit Muhurta" },
  { href: "/panchang/cities", label: "Panchang by city" },
  { href: "/panchang/choghadiya/cities", label: "Choghadiya by city" },
  { href: NUMEROLOGY_HREF, label: "Numerology" },
  { href: LIFE_PATH_HREF, label: "Life Path" },
  { href: CHALDEAN_HREF, label: "Chaldean" },
  { href: "/tools/degrees-to-nakshatra", label: "Degrees to Nakshatra" },
  { href: "/tools/planetary-positions", label: "Planetary Positions" },
  { href: "/tools/moon-nakshatra", label: "Moon Nakshatra by Date" },
  { href: "/tools/sidereal-sun-moon", label: "Sidereal Sun and Moon" },
  { href: "/tools/vimshottari-dasha", label: "Vimshottari from Birth Details" },
];

export const FOOTER_LEARN_RESOURCES: NavLink[] = [
  { href: LEARN_HREF, label: "Learn" },
  { href: "/widgets", label: "Free Astrology Widgets" },
  { href: "/learn/how-to-read-a-vedic-chart", label: "How to read a Vedic chart" },
  { href: "/learn/kundli", label: "Kundli" },
  { href: "/learn/lagna", label: "Lagna" },
  { href: "/learn/moon-sign", label: "Moon sign" },
  { href: "/learn/nakshatras", label: "Nakshatras" },
  { href: "/learn/nakshatra", label: "Nakshatra directory" },
  { href: "/learn/houses", label: "Houses" },
  { href: "/learn/grahas", label: "Grahas" },
  { href: "/learn/natal-chart", label: "Natal chart" },
  { href: "/learn/sidereal-vs-tropical", label: "Sidereal vs tropical" },
  { href: FESTIVALS_HREF, label: "Festivals" },
  { href: BLOG_HREF, label: "Blog" },
  { href: "/love-calculator", label: "Love Calculator" },
];

export const FOOTER_BRAND_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/author/aanukul-mishra", label: "Aanukul Mishra" },
  { href: "/contact", label: "Contact" },
  { href: "/editorial-policy", label: "Editorial Policy" },
  { href: "/methodology", label: "Methodology" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/data-usage", label: "Data Usage" },
];

/**
 * Public URL of the AGPL-3.0-or-later Corresponding Source: the monorepo with
 * the website, application API, and calculation service.
 * Empty string hides the footer "Source code" link.
 */
export function getSourceCodeUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SOURCE_CODE_URL?.trim() ?? "";
  if (!raw) return "";
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    return u.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

/** Link columns only (brand block is rendered separately). Horoscopes stays its own column. */
export const FOOTER_SECTIONS: FooterSection[] = [
  { id: "astrology", title: "Astrology", links: FOOTER_ASTROLOGY },
  { id: "horoscopes", title: "Horoscopes", links: FOOTER_HOROSCOPES },
  { id: "panchang-numerology", title: "Panchang & Numerology", links: FOOTER_PANCHANG_NUMEROLOGY },
  { id: "learn-resources", title: "Learn & Resources", links: FOOTER_LEARN_RESOURCES },
];
