import type { EnrichmentSource } from "@/features/content/recoveryEnrichment/types";

export const AUTHOR_LINE = "Method notes by Aanukul Mishra for Inner Light.";

export const SOURCE_SWISS_EPHEMERIS: EnrichmentSource = {
  label: "Swiss Ephemeris (pyswisseph 2.10)",
  detail:
    "Geocentric Sun, Moon and planet longitudes, plus civil sunrise and sunset (upper limb of the Sun with standard refraction, about −0.833°).",
};

export const SOURCE_LAHIRI: EnrichmentSource = {
  label: "Lahiri (Chitrapaksha) ayanamsha",
  detail:
    "The sidereal offset subtracted from tropical longitude: 23°51′25″ on 1 Jan 2000, 24°14′03″ on 1 Jan 2027 (Swiss Ephemeris SIDM_LAHIRI).",
};

export const SOURCE_IANA: EnrichmentSource = {
  label: "IANA time zone database",
  detail:
    "Converts UTC instants to local clock time, including daylight saving (Asia/Kolkata, Asia/Dubai, America/Toronto, America/Los_Angeles).",
};

export const SOURCE_ALMANAC_FIXTURES: EnrichmentSource = {
  label: "Inner Light almanac fixtures",
  detail:
    "Prebuilt daily JSON per city from the Inner Light calc engine. Every time in the tables below is copied from those files, not typed by hand.",
};

export const SOURCE_DRIK: EnrichmentSource = {
  label: "drik-panchanga routines",
  detail:
    "Tithi, nakshatra, yoga and karana end times, fed with Swiss Ephemeris sidereal Sun and Moon longitudes.",
};

export const SOURCE_SKY_EVENTS: EnrichmentSource = {
  label: "Inner Light sky-events 2026–2028",
  detail:
    "Station and lunation instants solved with Swiss Ephemeris (Moshier), geocentric apparent, tropical, rounded to the minute in UTC.",
};
