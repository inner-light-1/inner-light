import type { RelatedLink } from "@/features/content/components/RelatedLinks";
import { isRecoveryCorePath } from "@/lib/seo/recoveryCore";

/** Labels for recovery core URLs used by enrichment blocks and the home topic groups. */
const CORE_LINK_COPY: Record<string, Omit<RelatedLink, "href">> = {
  "/panchang": {
    label: "Today’s Panchang",
    description: "Tithi, nakshatra, yoga, karana and sunrise for any city.",
  },
  "/panchang/cities": {
    label: "Panchang by city",
    description: "Prebuilt daily Panchang pages for primary cities.",
  },
  "/panchang/choghadiya": {
    label: "Choghadiya today",
    description: "Eight day and eight night windows from local sunrise and sunset.",
  },
  "/panchang/choghadiya/cities": {
    label: "Choghadiya by city",
    description: "City pages for India, the Gulf, the UK, the US and Australia.",
  },
  "/panchang/rahu-kaal": {
    label: "Rahu Kaal today",
    description: "The weekday eighth of daylight to keep clear of new starts.",
  },
  "/panchang/abhijit-muhurta": {
    label: "Abhijit Muhurta",
    description: "The window around local solar noon.",
  },
  "/panchang/sharjah": {
    label: "Sharjah Panchang",
    description: "Tithi, nakshatra and sunrise for Sharjah (Asia/Dubai).",
  },
  "/panchang/hamilton": {
    label: "Hamilton Panchang",
    description: "Tithi, nakshatra and sunrise for Hamilton, Ontario.",
  },
  "/panchang/los-angeles": {
    label: "Los Angeles Panchang",
    description: "Tithi, nakshatra and sunrise for Los Angeles.",
  },
  "/panchang/delhi": {
    label: "Delhi Panchang",
    description: "Tithi, nakshatra and sunrise for New Delhi.",
  },
  "/panchang/choghadiya/sharjah": {
    label: "Sharjah Choghadiya",
    description: "Today’s day and night windows for Sharjah.",
  },
  "/panchang/choghadiya/hamilton": {
    label: "Hamilton Choghadiya",
    description: "Today’s day and night windows for Hamilton, Ontario.",
  },
  "/panchang/choghadiya/los-angeles": {
    label: "Los Angeles Choghadiya",
    description: "Today’s day and night windows for Los Angeles.",
  },
  "/panchang/choghadiya/delhi": {
    label: "Delhi Choghadiya",
    description: "Today’s day and night windows for New Delhi.",
  },
  "/astrology/2027-calendar": {
    label: "Astrology calendar 2027",
    description: "Stations, lunations and eclipses with UTC and local times.",
  },
  "/astrology/transit-calendar": {
    label: "Transit calendar 2026–2028",
    description: "Sign ingresses and stations with exact degrees.",
  },
  "/astrology/moon-phase": {
    label: "Moon phase today",
    description: "Phase, illumination and the next New and Full Moon.",
  },
  "/astrology/retrogrades-today": {
    label: "Retrogrades today",
    description: "Which planets are retrograde now and when each turns direct.",
  },
  "/astrology/horoscope": {
    label: "Daily horoscope",
    description: "Sky-tied readings for all twelve signs.",
  },
  "/astrology/horoscope/virgo": {
    label: "Virgo horoscope today",
    description: "Today’s Moon house and themes for Virgo.",
  },
  "/astrology/horoscope/virgo/weekly": {
    label: "Virgo weekly horoscope",
    description: "Seven Moon signs, one focus house for the week.",
  },
  "/astrology/signs/virgo": {
    label: "Virgo sign profile",
    description: "Element, modality, ruler and the dates of the sign.",
  },
  "/astrology/compatibility": {
    label: "Zodiac compatibility",
    description: "Pair readings from the angle between two Sun signs.",
  },
  "/astrology/birth-chart": {
    label: "Vedic birth chart (Kundli)",
    description: "Sidereal D1 chart, nakshatras and current dasha.",
  },
  "/astrology/western-natal-chart": {
    label: "Western natal chart",
    description: "Tropical Sun, Moon and rising from birth details.",
  },
  "/astrology/moon-sign-calculator": {
    label: "Moon sign calculator",
    description: "Sidereal and tropical Moon sign from birth details.",
  },
  "/astrology/sun-sign-calculator": {
    label: "Sun sign calculator",
    description: "Tropical and sidereal Sun sign for any birth date.",
  },
  "/astrology/ascendant-calculator": {
    label: "Ascendant calculator",
    description: "Rising sign from birth time and place.",
  },
  "/tools/planetary-positions": {
    label: "Planetary positions",
    description: "Sidereal (Lahiri) longitudes for any date.",
  },
  "/tools/moon-nakshatra": {
    label: "Moon nakshatra by date",
    description: "The Moon’s nakshatra and pada for any date.",
  },
  "/tools/degrees-to-nakshatra": {
    label: "Degrees to nakshatra",
    description: "Sidereal degree to nakshatra, pada and Vimshottari lord.",
  },
  "/tools/vimshottari-dasha": {
    label: "Vimshottari dasha",
    description: "Mahadasha sequence and balance from birth details.",
  },
  "/numerology": {
    label: "Numerology",
    description: "Life Path, name numbers and the Pythagorean method.",
  },
  "/numerology/life-path-calculator": {
    label: "Life Path calculator",
    description: "Month, day and year reduced separately, masters kept.",
  },
  "/learn": {
    label: "Learn astrology",
    description: "Guides to charts, Panchang, nakshatras and transits.",
  },
  "/learn/sidereal-vs-tropical": {
    label: "Sidereal vs tropical",
    description: "Why the two zodiacs differ by about 24° today.",
  },
  "/learn/nakshatras": {
    label: "What is a nakshatra?",
    description: "The 27 lunar mansions of 13°20′ each.",
  },
  "/learn/choghadiya": {
    label: "What is Choghadiya?",
    description: "The seven qualities and how the day is divided.",
  },
  "/learn/panchang": {
    label: "What is Panchang?",
    description: "The five limbs of the Hindu calendar.",
  },
  "/learn/how-to-read-a-vedic-chart": {
    label: "How to read a Vedic chart",
    description: "Lagna, houses, grahas and nakshatras in order.",
  },
  "/learn/houses": {
    label: "The twelve houses",
    description: "What each house covers in a chart.",
  },
  "/learn/transits": {
    label: "Transits",
    description: "How moving planets are read against a chart.",
  },
};

/** Related card for a recovery core path. Throws at module load if the path is not core. */
export function coreLink(href: string): RelatedLink {
  if (!isRecoveryCorePath(href)) {
    throw new Error(`coreLink: ${href} is not in RECOVERY_CORE_PATH_SET`);
  }
  const copy = CORE_LINK_COPY[href];
  if (!copy) throw new Error(`coreLink: missing copy for ${href}`);
  return { href, ...copy };
}
