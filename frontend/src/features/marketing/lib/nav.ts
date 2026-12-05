export type NavLink = {
  href: string;
  label: string;
};

export const CREATE_CHART_HREF = "/astrology/birth-chart";

/** Navamsha lives at /astrology/navamsha-chart. */
/** Western tools first; Vedic tools kept, listed after. */
export const ASTROLOGY_LINKS: NavLink[] = [
  { href: "/astrology/western-natal-chart", label: "Natal Chart" },
  { href: "/astrology/sun-sign-calculator", label: "Sun Sign" },
  { href: "/astrology/compatibility", label: "Zodiac Compatibility" },
  { href: "/love-calculator", label: "Love Calculator" },
  { href: "/astrology/synastry", label: "Synastry" },
  { href: "/astrology/birth-chart", label: "Vedic Birth Chart (Kundli)" },
  { href: "/astrology/moon-sign-calculator", label: "Moon Sign" },
  { href: "/astrology/ascendant-calculator", label: "Ascendant" },
  { href: "/astrology/navamsha-chart", label: "Navamsha" },
  { href: "/astrology/dasha", label: "Dasha" },
  { href: "/widgets", label: "Free Widgets" },
];

export const PANCHANG_HREF = "/panchang";
export const CHOGHADIYA_HREF = "/panchang/choghadiya";
export const RAHU_KAAL_HREF = "/panchang/rahu-kaal";
export const ABHIJIT_HREF = "/panchang/abhijit-muhurta";

export const PANCHANG_LINKS: NavLink[] = [
  { href: PANCHANG_HREF, label: "Panchang" },
  { href: CHOGHADIYA_HREF, label: "Choghadiya" },
  { href: RAHU_KAAL_HREF, label: "Rahu Kaal" },
  { href: ABHIJIT_HREF, label: "Abhijit Muhurta" },
];

export const NUMEROLOGY_HREF = "/numerology";
export const LIFE_PATH_HREF = "/numerology/life-path-calculator";

export const CHALDEAN_HREF = "/numerology/chaldean";

export const NUMEROLOGY_LINKS: NavLink[] = [
  { href: NUMEROLOGY_HREF, label: "Numerology" },
  { href: LIFE_PATH_HREF, label: "Life Path" },
  { href: CHALDEAN_HREF, label: "Chaldean" },
];

export const LEARN_HREF = "/learn";
export const FESTIVALS_HREF = "/festivals";
export const BLOG_HREF = "/blog";

export const HOROSCOPES_HREF = "/astrology/horoscope";

/**
 * Horoscopes menu. Hash items land on the index hub, which then links each
 * sign to the matching existing period or section route.
 */
/** Moon Phase and Retrogrades lead; period and topic links follow. */
export const HOROSCOPE_GROUPS: NavLink[][] = [
  [
    { href: "/astrology/moon-phase", label: "Moon Phase" },
    { href: "/astrology/retrogrades-today", label: "Retrogrades Today" },
    { href: "/astrology/transit-calendar", label: "Transit calendar" },
    { href: "/astrology/2027-calendar", label: "2027 calendar" },
  ],
  [
    { href: "/astrology/horoscope", label: "Today’s Horoscope" },
    { href: "/astrology/horoscope#tomorrow", label: "Tomorrow’s Horoscope" },
    { href: "/astrology/horoscope#weekly", label: "Weekly Horoscope" },
    { href: "/astrology/horoscope#monthly", label: "Monthly Horoscope" },
  ],
  [
    { href: "/astrology/horoscope#love", label: "Love Horoscope" },
    { href: "/astrology/horoscope#career", label: "Career Horoscope" },
  ],
];

export const HOROSCOPE_LINKS: NavLink[] = HOROSCOPE_GROUPS.flat();

export function pathIsUnder(pathname: string, href: string): boolean {
  const path = href.split("#")[0] || href;
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function astrologySectionActive(pathname: string): boolean {
  if (dailySectionActive(pathname)) return false;
  if (pathIsUnder(pathname, "/love-calculator")) return true;
  return pathIsUnder(pathname, "/astrology");
}

export function dailySectionActive(pathname: string): boolean {
  return (
    pathIsUnder(pathname, "/astrology/horoscope") ||
    pathIsUnder(pathname, "/astrology/moon-phase") ||
    pathIsUnder(pathname, "/astrology/retrogrades-today") ||
    pathIsUnder(pathname, "/astrology/transit-calendar") ||
    pathIsUnder(pathname, "/astrology/2027-calendar")
  );
}

export function dailyLinkActive(pathname: string, href: string, hash = ""): boolean {
  const [path, hrefHash] = href.split("#");
  const base = path || href;
  const currentHash = hash.replace(/^#/, "");
  const onIndex = pathname === "/astrology/horoscope" || pathname === "/astrology/horoscope/";
  if (
    base === "/astrology/moon-phase" ||
    base === "/astrology/retrogrades-today" ||
    base === "/astrology/transit-calendar" ||
    base === "/astrology/2027-calendar"
  ) {
    return pathIsUnder(pathname, base);
  }
  if (hrefHash === "tomorrow") {
    return /\/horoscope\/[a-z]+\/tomorrow\/?$/.test(pathname) || (onIndex && currentHash === "tomorrow");
  }
  if (hrefHash === "weekly") {
    return /\/horoscope\/[a-z]+\/weekly\/?$/.test(pathname) || (onIndex && currentHash === "weekly");
  }
  if (hrefHash === "monthly") {
    return /\/horoscope\/[a-z]+\/monthly\/?$/.test(pathname) || (onIndex && currentHash === "monthly");
  }
  if (hrefHash === "love") {
    return onIndex && currentHash === "love";
  }
  if (hrefHash === "career") {
    return onIndex && currentHash === "career";
  }
  if (base === HOROSCOPES_HREF && !hrefHash) {
    if (onIndex) return currentHash === "" || currentHash === "signs";
    return /\/horoscope\/[a-z]+\/?$/.test(pathname);
  }
  return pathIsUnder(pathname, href);
}

export function panchangPageActive(pathname: string): boolean {
  if (pathIsUnder(pathname, CHOGHADIYA_HREF)) return false;
  if (pathIsUnder(pathname, RAHU_KAAL_HREF)) return false;
  if (pathIsUnder(pathname, ABHIJIT_HREF)) return false;
  return pathIsUnder(pathname, PANCHANG_HREF);
}

export function choghadiyaPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, CHOGHADIYA_HREF);
}

export function rahuKaalPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, RAHU_KAAL_HREF);
}

export function abhijitPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, ABHIJIT_HREF);
}

export function panchangSectionActive(pathname: string): boolean {
  return pathIsUnder(pathname, PANCHANG_HREF);
}

export function panchangLinkActive(pathname: string, href: string): boolean {
  if (href === PANCHANG_HREF) return panchangPageActive(pathname);
  return pathIsUnder(pathname, href);
}

export function numerologyPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, NUMEROLOGY_HREF) && !pathIsUnder(pathname, LIFE_PATH_HREF);
}

export function lifePathPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, LIFE_PATH_HREF);
}

export function numerologySectionActive(pathname: string): boolean {
  return pathIsUnder(pathname, NUMEROLOGY_HREF);
}

export function numerologyLinkActive(pathname: string, href: string): boolean {
  if (href === NUMEROLOGY_HREF) return numerologyPageActive(pathname);
  return pathIsUnder(pathname, href);
}

export function learnPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, LEARN_HREF);
}

export function festivalsPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, FESTIVALS_HREF) || pathIsUnder(pathname, "/guides");
}

export function blogPageActive(pathname: string): boolean {
  return pathIsUnder(pathname, BLOG_HREF);
}
