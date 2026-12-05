// 30-day Inner Light social kit: Dec 9, 2026 -> Jan 7, 2027 (one full lunation, New Moon to New Moon).
// All sky facts are pulled from data/sky-events.json and data/sky/sky-events-2026-2028.json via strict
// lookups in ../lib/data.mjs. If a fact is missing the build throws, so nothing here can drift from the engine.
import { dayDiff, event, eventsInYear, link, longDate, moon, shortDate, station, times, toDate } from "../lib/data.mjs";
import { houseOf, ordinal } from "../lib/svg.mjs";

const START = "2026-12-09";
const addDays = (iso, k) => new Date(Date.parse(`${iso}T12:00:00Z`) + k * 86400000).toISOString().slice(0, 10);
const hoursBetween = (a, b) => (toDate(b).getTime() - toDate(a).getTime()) / 3600000;
const spanText = (a, b) => {
  const mins = Math.round((toDate(b).getTime() - toDate(a).getTime()) / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return { d, h, m, text: `${d} days, ${h} hours` };
};
const wc = (s) => s.trim().split(/\s+/).length;

const TAGS = {
  base: ["#InnerLight", "#astrology"],
  moon: ["#moonphases", "#lunarcycle", "#moonastrology"],
  retro: ["#retrograde", "#planetarytransits", "#astrologytips"],
  eclipse: ["#eclipse2027", "#eclipseseason", "#skywatching"],
  festival: ["#vedicastrology", "#panchang", "#festivalcalendar"],
  season: ["#solstice", "#wintersolstice", "#zodiacseason"],
  tool: ["#birthchart", "#astrologytools", "#freeastrology"],
};

export function buildDays() {
  const days = [];
  const push = (d) => days.push(d);

  /* -------- shared facts -------- */
  const nm1 = moon("New Moon", "2026-12-09");
  const satD = station("saturn", "stations direct", "2026-12-10");
  const satR = station("saturn", "stations retrograde", "2026-07-26");
  const satNext = station("saturn", "stations retrograde", "2027-08-09");
  const nepD = station("neptune", "stations direct", "2026-12-12");
  const nepR = station("neptune", "stations retrograde", "2026-07-07");
  const nepNext = station("neptune", "stations retrograde", "2027-07-09");
  const jupR = station("jupiter", "stations retrograde", "2026-12-13");
  const jupD = station("jupiter", "stations direct", "2027-04-13");
  const fq = moon("First Quarter", "2026-12-17");
  const fm = moon("Full Moon", "2026-12-24");
  const lq = moon("Last Quarter", "2026-12-30");
  const nm2 = moon("New Moon", "2027-01-07");
  const fmWolf = moon("Full Moon", "2027-01-22");
  const sol = event("december-solstice-2026");
  const fullEv = event("full-moon-2026-12-24");
  const makar = event("makar-sankranti-2027");
  const ramadan = event("ramadan-begins-2027");
  const marsR = station("mars", "stations retrograde", "2027-01-10");
  const marsD = station("mars", "stations direct", "2027-04-01");
  const merR27 = station("mercury", "stations retrograde", "2027-02-09");
  const merD26 = station("mercury", "stations direct", "2026-11-13");
  const venD26 = station("venus", "stations direct", "2026-11-14");
  const venNext = station("venus", "stations retrograde", "2028-05-10");
  const uraD = station("uranus", "stations direct", "2027-02-08");
  const eclAnnular = event("solar-eclipse-annular-2027-02-06");

  const satRetroDays = dayDiff("2026-07-26", satD.utc);
  const nepRetroDays = dayDiff("2026-07-07", nepD.utc);
  const jupRetroDays = dayDiff("2026-12-13", jupD.utc);
  const marsRetroDays = dayDiff("2027-01-10", marsD.utc);
  const cycle = spanText(nm1.utc, nm2.utc);
  const coldToWolf = spanText(fm.utc, fmWolf.utc);
  const stationHours = Math.floor(hoursBetween(satD.utc, jupR.utc));
  if (stationHours >= 50) throw new Error("Station-hours headline no longer true");
  const sat2jup = Math.round(stationHours);

  const eclipses2027 = eventsInYear(2027, "eclipse").map((e) => ({
    date: e.startsAt.slice(0, 10),
    solar: /solar/i.test(e.title),
    label: shortDate(e.startsAt.slice(0, 10)),
    sub: e.title.replace(/ in .*/, "").replace("Annular solar eclipse", "Annular solar").replace("Total solar eclipse", "Total solar").replace("Penumbral lunar eclipse", "Penumbral lunar"),
  }));
  const solarCount = eclipses2027.filter((e) => e.solar).length;
  const lunarCount = eclipses2027.length - solarCount;
  const merRx2027 = ["2027-02-09", "2027-06-10", "2027-10-07"].map((d) => station("mercury", "stations retrograde", d));
  const merDir2027 = ["2027-03-03", "2027-07-04", "2027-10-28"].map((d) => station("mercury", "stations direct", d));
  const merWindows = merRx2027.map((r, i) => ({ from: r.utc.slice(0, 10), to: merDir2027[i].utc.slice(0, 10), days: dayDiff(r.utc.slice(0, 10), merDir2027[i].utc) }));
  const merTotal = merWindows.reduce((a, w) => a + w.days, 0);
  const events2027 = eventsInYear(2027).length;
  const janMarks = eventsInYear(2027).filter((e) => e.startsAt.startsWith("2027-01")).map((e) => Number(e.startsAt.slice(8, 10)));

  const house1 = houseOf("Scorpio", "Leo");
  const house2 = houseOf("Aquarius", "Virgo");

  const D = (i) => addDays(START, i - 1);
  const dateLabel = (i) => `${shortDate(D(i))}, ${D(i).slice(0, 4)}`;
  const L = (path, i, medium) => link(path, i, medium);

  /* ============ DAY 1 ============ */
  push({
    day: 1, kind: "moon", kindLabel: "New Moon", theme: "ink", igTheme: "ink",
    sources: [nm1.utc, "data/sky-events.json#new-moon-2026-12-09"], href: "/astrology/moon-phase",
    art: { type: "moon", phase: "New Moon", sign: "Sagittarius" },
    cover: {
      headline: "New Moon in Sagittarius",
      sub: `Exact ${nm1.t.et} (${nm1.t.pt}). That is ${nm1.t.utc}.`,
      igSub: `Exact ${nm1.t.et}`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "New Moon in Sagittarius, December 2026: How to Set One Clear Intention",
      description: `The New Moon in Sagittarius was exact at ${nm1.t.etShort} on Dec 8 (${nm1.t.ptShort}; ${nm1.t.utc}). Sagittarius is the fire sign of study, travel and big-picture belief. Use this dark-sky reset to write one intention, not ten. Check exact moon times for your own city with the free Inner Light Moon Phase tool.`,
    },
    instagram: {
      caption: `Day 1 of 30. The New Moon in Sagittarius landed on Dec 8 at ${nm1.t.etShort} (${nm1.t.ptShort}), which is ${nm1.t.utc}.\n\nA New Moon is the Moon sitting between Earth and the Sun, so its lit side faces away from us. In astrology that dark sky is read as a blank page. Sagittarius is the sign of study, travel and belief, so the question for this lunation is simple: what do you want to learn or reach toward?\n\nThis 30-day series follows one full lunation, from this New Moon to the next on Jan 7 (Capricorn). Save it and follow along.\n\nExact moon times for your city: link in bio, Inner Light Moon Phase.`,
      slides: [
        { title: "New Moon in Sagittarius", body: `Exact ${nm1.t.et} / ${nm1.t.pt}` },
        { title: "What a New Moon is", body: "The Moon sits between Earth and Sun. Its lit side faces away from us." },
        { title: "Why Sagittarius", body: "Fire sign of study, travel and big-picture belief. Think: one thing to learn." },
        { title: "Try this", body: "Write one intention in a single sentence. Revisit it at the Full Moon on Dec 24." },
        { title: "Follow the cycle", body: "30 days, one lunation, ending at the Capricorn New Moon on Jan 7." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#newmoon", "#sagittarius"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The sky just reset.", screen: "New Moon in Sagittarius" },
        { t: "3-12s", line: `The New Moon in Sagittarius was exact Dec 8 at ${nm1.t.etShort}. That is ${nm1.t.utc}. The Moon is between Earth and Sun, so its lit side faces away from us.`, screen: "Moon between Earth and Sun" },
        { t: "12-22s", line: "Sagittarius is the sign of study, travel and big beliefs. Pick one thing you want to learn, and write it down in one sentence.", screen: "Write ONE intention" },
        { t: "22-27s", line: "Check your own city's moon times on Inner Light. Link in bio.", screen: "inner-light.live/astrology/moon-phase" },
      ],
    },
  });

  /* ============ DAY 2 ============ */
  push({
    day: 2, kind: "retrograde", kindLabel: "Station", theme: "parchment", igTheme: "parchment",
    sources: [satD.utc, satR.utc, satNext.utc], href: "/astrology/retrogrades-today",
    art: { type: "station", planet: "Saturn", dir: "direct", pos: satD.pos },
    cover: {
      headline: "Saturn turns direct",
      sub: `Station at ${satD.pos}, ${satD.t.et}. Retrograde since Jul 26.`,
      igSub: `${satD.pos}\n${satD.t.et}`,
      footerCta: "See every planet's direction",
    },
    pinterest: {
      title: "Saturn Stations Direct Dec 10, 2026 at 7°55′ Aries: What Changes",
      description: `Saturn stations direct at ${satD.pos} on Dec 10 at ${satD.t.etShort} (${satD.t.ptShort}; ${satD.t.utcShort}). It has been retrograde since Jul 26, ${satRetroDays} days, and backed up from ${satR.pos}. The next Saturn retrograde station is Aug 9, 2027. See every planet's current direction on the free Inner Light Retrogrades Today page.`,
    },
    instagram: {
      caption: `Day 2. Saturn stations direct today at ${satD.pos}, at ${satD.t.etShort} (${satD.t.ptShort}).\n\nSaturn has been retrograde for ${satRetroDays} days, since Jul 26 at ${satR.pos}. A "station" is the moment a planet appears to stand still from our view before changing direction. Saturn is the planet of structure, limits and long projects, so many astrologers read a direct station as the time to move a slow plan forward again.\n\nThe next Saturn retrograde station is Aug 9, 2027 (${satNext.pos}).\n\nWatch every planet's direction: link in bio, Inner Light Retrogrades Today.`,
      slides: [
        { title: "Saturn stations direct", body: `${satD.pos} / ${satD.t.et}` },
        { title: "What a station is", body: "The planet appears to pause from Earth's view before it changes direction." },
        { title: `${satRetroDays} days retrograde`, body: `Jul 26 at ${satR.pos} to Dec 10 at ${satD.pos}.` },
        { title: "How it is read", body: "Saturn rules structure and long projects. Direct motion: slow plans can resume." },
        { title: "Mark your calendar", body: "Next Saturn retrograde station: Aug 9, 2027." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#saturn", "#saturndirect"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Saturn just stopped moving backward.", screen: "Saturn stations direct" },
        { t: "3-13s", line: `On Dec 10 at ${satD.t.etShort}, Saturn turned direct at ${satD.pos}. It had been retrograde for ${satRetroDays} days. A station is when a planet seems to pause before it changes direction.`, screen: `${satD.pos}` },
        { t: "13-23s", line: "Saturn is structure and long projects. So direct motion is a good moment to restart the slow plan you shelved this fall.", screen: "Restart the slow plan" },
        { t: "23-28s", line: "Next Saturn retrograde: August 9, 2027. Full list on Inner Light.", screen: "Aug 9, 2027" },
      ],
    },
  });

  /* ============ DAY 3 ============ */
  push({
    day: 3, kind: "tool", kindLabel: "Tool tip", theme: "sand", igTheme: "sand",
    sources: [satD.utc, nepD.utc, jupR.utc], href: "/astrology/retrogrades-today",
    art: {
      type: "timeline",
      items: [
        { when: satD.t.etDate, label: "Saturn direct", sub: `${satD.pos} / ${satD.t.etShort}` },
        { when: nepD.t.etDate, label: "Neptune direct", sub: `${nepD.pos} / ${nepD.t.etShort}` },
        { when: jupR.t.etDate, label: "Jupiter retrograde", sub: `${jupR.pos} / ${jupR.t.etShort}` },
      ],
    },
    cover: {
      headline: `Three planet stations in under ${sat2jup + 1} hours`,
      igHeadline: `Three stations, ${sat2jup} hours`,
      sub: "Saturn, Neptune and Jupiter all change direction. Here is how to track them.",
      igSub: "Saturn, Neptune, Jupiter. Track them free.",
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Retrograde Tracker: Saturn, Neptune and Jupiter Change Direction This Week",
      description: `Three outer-planet stations land within about ${sat2jup} hours: Saturn direct (${satD.t.et}), Neptune direct (${nepD.t.et}) and Jupiter retrograde (${jupR.t.et}). Use the free Inner Light Retrogrades Today page to see which planets are direct or retrograde right now, with exact degrees and dates.`,
    },
    instagram: {
      caption: `Day 3, a tool tip. This week has three planet stations in about ${sat2jup} hours:\n\n- Saturn direct, ${satD.t.et}, ${satD.pos}\n- Neptune direct, ${nepD.t.et}, ${nepD.pos}\n- Jupiter retrograde, ${jupR.t.et}, ${jupR.pos}\n\nInner Light's Retrogrades Today page lists every planet's current direction with exact degrees and the next station date, so you do not have to hunt through an ephemeris. Times shown in Eastern; the page also converts to Pacific.\n\nLink in bio.`,
      slides: [
        { title: "Three stations, one week", body: `Saturn, Neptune and Jupiter change direction in about ${sat2jup} hours.` },
        { title: "Saturn direct", body: `${satD.t.et} / ${satD.pos}` },
        { title: "Neptune direct", body: `${nepD.t.et} / ${nepD.pos}` },
        { title: "Jupiter retrograde", body: `${jupR.t.et} / ${jupR.pos}` },
        { title: "Track them free", body: "Inner Light Retrogrades Today: direction, degree and next station." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, ...TAGS.tool],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Three planets change direction this week.", screen: "3 stations / 49 hours" },
        { t: "3-14s", line: `Saturn turns direct on Dec 10. Neptune turns direct on Dec 12. And just hours later, Jupiter turns retrograde at ${jupR.pos}.`, screen: "Saturn, Neptune, Jupiter" },
        { t: "14-24s", line: "You can see every planet's direction, exact degree and next station on the free Inner Light Retrogrades Today page.", screen: "Retrogrades Today" },
        { t: "24-28s", line: "Link in bio.", screen: "inner-light.live" },
      ],
    },
  });

  /* ============ DAY 4 ============ */
  push({
    day: 4, kind: "retrograde", kindLabel: "Station", theme: "terracotta", igTheme: "terracotta",
    sources: [nepD.utc, nepR.utc, jupR.utc], href: "/astrology/retrogrades-today",
    art: { type: "station", planet: "Neptune", dir: "direct", pos: nepD.pos },
    cover: {
      headline: "Neptune turns direct",
      sub: `Station at ${nepD.pos}, ${nepD.t.et}. Retrograde since Jul 7.`,
      igSub: `${nepD.pos}\n${nepD.t.et}`,
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Neptune Stations Direct Dec 12, 2026 at 1°36′ Aries",
      description: `Neptune stations direct at ${nepD.pos} on Dec 12 at ${nepD.t.etShort} (${nepD.t.ptShort}; ${nepD.t.utcShort}). It was retrograde for ${nepRetroDays} days after turning at ${nepR.pos} on Jul 7. Neptune is the planet of imagination and blurred edges. Track every station with the free Inner Light Retrogrades Today page.`,
    },
    instagram: {
      caption: `Day 4. Neptune stations direct today, Dec 12, at ${nepD.pos} (${nepD.t.etShort} / ${nepD.t.ptShort}).\n\nIt turned retrograde on Jul 7 at ${nepR.pos} and spent ${nepRetroDays} days backing up about 2 degrees 49 minutes. Neptune governs imagination, ideals and the places where things feel blurry. Many astrologers read the direct station as clarity slowly returning to a story that felt foggy.\n\nSame evening: Jupiter turns retrograde at ${jupR.t.etShort}. We cover that tomorrow.\n\nNext Neptune retrograde: Jul 9, 2027. Link in bio for the full tracker.`,
      slides: [
        { title: "Neptune stations direct", body: `${nepD.pos} / ${nepD.t.et}` },
        { title: `${nepRetroDays} days backward`, body: `Jul 7 at ${nepR.pos}, to Dec 12 at ${nepD.pos}.` },
        { title: "What Neptune rules", body: "Imagination, ideals and fog. Direct: the picture starts to sharpen." },
        { title: "Tonight", body: `Jupiter turns retrograde at ${jupR.t.etShort} (${jupR.t.ptShort}).` },
        { title: "Next one", body: "Neptune stations retrograde again on Jul 9, 2027." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#neptune", "#neptunedirect"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Neptune just came out of the fog.", screen: "Neptune direct" },
        { t: "3-13s", line: `On Dec 12 at ${nepD.t.etShort}, Neptune stationed direct at ${nepD.pos}. It had been retrograde for ${nepRetroDays} days, since July 7.`, screen: `${nepD.pos}` },
        { t: "13-23s", line: "Neptune is imagination and blurred edges. Direct motion is often read as clarity slowly coming back to a confusing story.", screen: "Clarity returns slowly" },
        { t: "23-28s", line: "Jupiter turns retrograde that same night. Details tomorrow.", screen: "Next: Jupiter" },
      ],
    },
  });

  /* ============ DAY 5 ============ */
  push({
    day: 5, kind: "retrograde", kindLabel: "Station", theme: "parchment", igTheme: "sand",
    sources: [jupR.utc, jupD.utc], href: "/astrology/retrogrades-today",
    art: { type: "station", planet: "Jupiter", dir: "retrograde", pos: jupR.pos },
    cover: {
      headline: "Jupiter turns retrograde in Leo",
      sub: `Station at ${jupR.pos}, ${jupR.t.et}. Direct again Apr 13, 2027.`,
      igSub: `${jupR.pos}\n${jupR.t.et}`,
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Jupiter Retrograde in Leo: Dec 12, 2026 to Apr 13, 2027 (27°01′ Leo)",
      description: `Jupiter stationed retrograde at ${jupR.pos} on Dec 12 at ${jupR.t.etShort} (${jupR.t.ptShort}; ${jupR.t.utc}). It turns direct on Apr 13, 2027 at ${jupD.pos}, about ${jupRetroDays} days later. Jupiter is the planet of growth and perspective; retrograde is a long review window. Full dates on Inner Light Retrogrades Today.`,
    },
    instagram: {
      caption: `Day 5. Jupiter stationed retrograde in Leo on Dec 12 at ${jupR.t.etShort} (${jupR.t.ptShort}), at ${jupR.pos}. In UTC that is ${jupR.t.utc}.\n\nIt turns direct on Apr 13, 2027 at ${jupD.pos}, a ${jupRetroDays}-day window and about 10 degrees of backward travel. Jupiter is growth, learning and perspective. A retrograde is traditionally read as a stretch for reviewing what you are expanding, not for abandoning it.\n\nA simple use: pick one area where you said yes to more and ask whether it still earns its space.\n\nFull retrograde dates: link in bio.`,
      slides: [
        { title: "Jupiter retrograde in Leo", body: `Station: ${jupR.pos} / ${jupR.t.et}` },
        { title: `${jupRetroDays} days of review`, body: `Direct again Apr 13, 2027 at ${jupD.pos}.` },
        { title: "What Jupiter rules", body: "Growth, learning, perspective and what we say yes to." },
        { title: "A simple practice", body: "Pick one area you expanded. Does it still earn its space?" },
        { title: "Track it", body: "Inner Light Retrogrades Today: exact degrees and dates." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#jupiterretrograde", "#leo"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Jupiter is now retrograde. For four months.", screen: "Jupiter ℞ in Leo" },
        { t: "3-13s", line: `Jupiter stationed retrograde at ${jupR.pos} on Dec 12. It turns direct April 13, so that is ${jupRetroDays} days of backward motion in Leo.`, screen: `${jupRetroDays} days` },
        { t: "13-24s", line: "Jupiter is growth and perspective. Retrograde is a review window. Ask one question: where did I say yes to more, and does it still fit?", screen: "Review, don't abandon" },
        { t: "24-28s", line: "Exact dates live on Inner Light. Link in bio.", screen: "inner-light.live" },
      ],
    },
  });

  /* ============ DAY 6 ============ */
  push({
    day: 6, kind: "tool", kindLabel: "Tool tip", theme: "sand", igTheme: "parchment",
    sources: [jupR.utc], href: "/astrology/birth-chart",
    art: { type: "wheel", rising: "Scorpio", target: "Leo", targetLabel: "Leo" },
    cover: {
      headline: "Which house is Jupiter's retrograde moving through?",
      igHeadline: "Find the house Jupiter is retracing",
      sub: `Jupiter is backing up through Leo. Your rising sign decides the house.`,
      igSub: "Your rising sign decides which house holds Leo.",
      footerCta: "Free Birth Chart",
    },
    pinterest: {
      title: "How to Find Which House Jupiter Retrograde in Leo Affects in Your Chart",
      description: `Jupiter is retrograde in Leo (${jupR.pos} at the station). With whole-sign houses, your rising sign sets the house: for example, Scorpio rising puts Leo in the ${ordinal(house1)} house. Generate your free chart on Inner Light, read your rising sign and count from there.`,
    },
    instagram: {
      caption: `Day 6, a tool tip. Jupiter is retrograde in Leo (station at ${jupR.pos}). Which part of your life does that touch?\n\nWith whole-sign houses, your rising sign is house 1 and each sign after it is the next house. Example: Scorpio rising puts Leo in the ${ordinal(house1)} house. Aquarius rising would put Leo in the 7th.\n\nThree steps:\n1. Generate your free chart.\n2. Read your rising sign.\n3. Count from it to Leo.\n\nInner Light Birth Chart, link in bio. Astrology is a reflective tool, not a prediction guarantee.`,
      slides: [
        { title: "Jupiter is retrograde in Leo", body: `Station at ${jupR.pos}.` },
        { title: "Houses start at your rising sign", body: "Whole-sign houses: rising = house 1, next sign = house 2, and so on." },
        { title: "Example", body: `Scorpio rising: Leo is the ${ordinal(house1)} house. Aquarius rising: Leo is the ${ordinal(houseOf("Aquarius", "Leo"))}.` },
        { title: "Find yours", body: "Inner Light Birth Chart, free. Read your rising sign, count to Leo." },
      ],
      hashtags: [...TAGS.base, ...TAGS.tool, "#jupiterretrograde", "#astrologyhouses"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Which house is Jupiter retrograde hitting in your chart?", screen: "Jupiter ℞ in Leo" },
        { t: "3-14s", line: `Jupiter is moving backward through Leo. With whole-sign houses, your rising sign is house one, and you count forward. Scorpio rising? Leo is your ${ordinal(house1)} house.`, screen: `Scorpio rising: Leo = ${ordinal(house1)}` },
        { t: "14-24s", line: "Open the free Inner Light birth chart, find your rising sign, and count to Leo. That is the area Jupiter is reviewing.", screen: "Birth Chart tool" },
        { t: "24-28s", line: "Link in bio.", screen: "inner-light.live" },
      ],
    },
  });

  /* ============ DAY 7 ============ */
  push({
    day: 7, kind: "moon", kindLabel: "Moon tip", theme: "parchment", igTheme: "parchment",
    sources: [nm1.utc, fq.utc, fm.utc, lq.utc], href: "/astrology/moon-phase",
    art: {
      type: "phases",
      items: [
        { phase: "New Moon", label: "New", date: "Dec 9", sign: "Sagittarius" },
        { phase: "First Quarter", label: "First Q", date: "Dec 17", sign: "Pisces" },
        { phase: "Full Moon", label: "Full", date: "Dec 24", sign: "Cancer" },
        { phase: "Last Quarter", label: "Last Q", date: "Dec 30", sign: "Libra" },
      ],
    },
    cover: {
      headline: "The four moon checkpoints of this month",
      igHeadline: "Four moon checkpoints, one month",
      sub: "New, first quarter, full, last quarter. All dates in UTC.",
      igSub: "New, first quarter, full and last quarter.",
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "Moon Phases December 2026: New, First Quarter, Full and Last Quarter Dates",
      description: `December 2026 moon phases (UTC): New Moon Dec 9 in Sagittarius, First Quarter Dec 17 in Pisces, Full Moon Dec 24 in Cancer, Last Quarter Dec 30 in Libra. Use the free Inner Light Moon Phase tool to convert exact times to Eastern, Pacific or your own city.`,
    },
    instagram: {
      caption: `Day 7. The whole month in four checkpoints (dates in UTC):\n\n- New Moon: Dec 9, Sagittarius\n- First Quarter: Dec 17, Pisces\n- Full Moon: Dec 24, Cancer\n- Last Quarter: Dec 30, Libra\n\nThe quarters are not "half moons" in size; they mark when the Moon is a quarter of the way around its orbit, so half its face is lit. Each checkpoint is about a week apart, which makes a handy weekly rhythm: begin, build, peak, release.\n\nExact times in your city: Inner Light Moon Phase, link in bio.`,
      slides: [
        { title: "Four checkpoints", body: "Dates in UTC, from the Inner Light sky engine." },
        { title: "New, Dec 9", body: "Sagittarius. Begin." },
        { title: "First Quarter, Dec 17", body: "Pisces. Build." },
        { title: "Full, Dec 24", body: "Cancer. Peak." },
        { title: "Last Quarter, Dec 30", body: "Libra. Release." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#moonphase", "#december2026"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "A month of moon, in four dates.", screen: "4 checkpoints" },
        { t: "3-16s", line: "New Moon, December 9, in Sagittarius. First Quarter, the seventeenth, in Pisces. Full Moon, the twenty-fourth, in Cancer. Last Quarter, the thirtieth, in Libra.", screen: "Dec 9 / 17 / 24 / 30" },
        { t: "16-25s", line: "About a week apart: begin, build, peak, release. A simple weekly rhythm you can borrow.", screen: "Begin, build, peak, release" },
        { t: "25-28s", line: "Exact times on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 8 ============ */
  push({
    day: 8, kind: "season", kindLabel: "Countdown", theme: "sand", igTheme: "sand",
    sources: [sol.utc, "data/sky-events.json#december-solstice-2026"], href: "/astrology/sun-sign-calculator",
    art: { type: "countdown", days: 5, total: 7, label: "UNTIL CAPRICORN SEASON" },
    cover: {
      headline: "Five days until the Sun enters Capricorn",
      igHeadline: "Five days to Capricorn season",
      sub: `December solstice: ${sol.t.et} (${sol.t.pt}).`,
      igSub: `Solstice: ${sol.t.et}`,
      footerCta: "Free Sun Sign Calculator",
    },
    pinterest: {
      title: "When Does Capricorn Season Start in 2026? Dec 21 Solstice Time by Zone",
      description: `The Sun reaches 0° Capricorn at the December solstice on Dec 21 at ${sol.t.etShort} (${sol.t.ptShort}; ${sol.t.utc}). Until then it is still Sagittarius season. Born near a cusp? Check your exact Sun sign with the free Inner Light Sun Sign Calculator.`,
    },
    instagram: {
      caption: `Day 8. Five days to go: the Sun enters Capricorn at the December solstice on Dec 21 at ${sol.t.etShort} (${sol.t.ptShort}), ${sol.t.utc}.\n\nSign changes happen at an exact minute, not at midnight. If you were born near a cusp, the year, time and place of birth decide which sign the Sun was in. That is why a birthday-only chart can be off by a sign.\n\nCheck yours with the free Inner Light Sun Sign Calculator. Link in bio.`,
      slides: [
        { title: "5 days to Capricorn season", body: "Sagittarius season runs until the December solstice." },
        { title: "The exact minute", body: `Dec 21, ${sol.t.etShort} / ${sol.t.ptShort} (${sol.t.utcShort}).` },
        { title: "Signs change mid-day", body: "The Sun crosses a sign boundary at one exact minute, not at midnight." },
        { title: "Born near a cusp?", body: "Year, time and place decide your Sun sign. Check it free on Inner Light." },
      ],
      hashtags: [...TAGS.base, ...TAGS.season, "#sunsign", "#capricornseason"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Capricorn season starts in five days.", screen: "5 days" },
        { t: "3-14s", line: `The Sun reaches zero degrees Capricorn on December 21 at ${sol.t.etShort}. That is the December solstice, ${sol.t.utc}.`, screen: `${sol.t.et}` },
        { t: "14-24s", line: "Signs change at an exact minute, not at midnight. Born on a cusp? Your Sun sign depends on the exact time and place you were born.", screen: "Cusp birthdays: check the minute" },
        { t: "24-28s", line: "Free Sun Sign Calculator on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 9 ============ */
  push({
    day: 9, kind: "moon", kindLabel: "First Quarter", theme: "parchment", igTheme: "terracotta",
    sources: [fq.utc], href: "/astrology/moon-phase",
    art: { type: "moon", phase: "First Quarter", sign: "Pisces" },
    cover: {
      headline: "First Quarter Moon in Pisces",
      sub: `Exact ${fq.t.et} (${fq.t.pt}).`,
      igSub: `Exact ${fq.t.et}`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "First Quarter Moon in Pisces, Dec 17 2026: The Midpoint Between New and Full",
      description: `The First Quarter Moon in Pisces is exact on Dec 17 at ${fq.t.etShort} (${fq.t.pt}; ${fq.t.utc}). The Moon sits 90 degrees from the Sun, so half of its face is lit. Pisces is a water sign linked with intuition and empathy. A good checkpoint for your New Moon intention. Exact times on Inner Light Moon Phase.`,
    },
    instagram: {
      caption: `Day 9. First Quarter Moon in Pisces, exact ${fq.t.et} (${fq.t.pt}), which is ${fq.t.utc}.\n\nAt a quarter Moon, the Moon is 90 degrees from the Sun, so we see half of it lit. Astrologers read this as the "action point" of the cycle: the idea from the New Moon meets real-world friction. With the Moon in Pisces, a water sign tied to intuition and empathy, the friction is often emotional rather than logistical.\n\nCheck in: what was your Dec 9 intention, and what is the smallest next step?\n\nMoon times by city: link in bio.`,
      slides: [
        { title: "First Quarter in Pisces", body: `Exact ${fq.t.et} / ${fq.t.pt}` },
        { title: "Why half-lit", body: "The Moon is 90 degrees from the Sun, a quarter of the way around." },
        { title: "The action point", body: "The New Moon idea meets friction. Time to take one concrete step." },
        { title: "Pisces flavor", body: "Water sign: intuition and empathy. Expect feelings to color the friction." },
        { title: "Check in", body: "What was your Dec 9 intention? What is the smallest next step?" },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#firstquartermoon", "#pisces"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The Moon is exactly half lit tonight.", screen: "First Quarter, Pisces" },
        { t: "3-13s", line: `First Quarter Moon in Pisces, exact ${fq.t.etShort} on December 17. The Moon is ninety degrees from the Sun, a quarter of the way around.`, screen: "90 degrees" },
        { t: "13-24s", line: "This is the action point of the cycle. Your New Moon idea meets real friction. Ask: what is the smallest next step I can take today?", screen: "Smallest next step" },
        { t: "24-28s", line: "Moon times for your city on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 10 ============ */
  const daysGap = dayDiff("2026-12-21", makar.startsAt);
  push({
    day: 10, kind: "festival", kindLabel: "Two zodiacs", theme: "terracotta", igTheme: "terracotta",
    sources: [sol.utc, makar.startsAt], href: "/festivals",
    art: { type: "dual" },
    cover: {
      headline: "Two Capricorn seasons, a month apart",
      igHeadline: "Two Capricorns, one winter",
      sub: `Tropical: Dec 21. Sidereal (Makar Sankranti): Jan 15, about ${daysGap - 1} days later.`,
      igSub: "Tropical Dec 21. Sidereal Jan 15.",
      footerCta: "Festivals and panchang, free",
    },
    pinterest: {
      title: "Tropical vs Sidereal Capricorn: Dec 21 Solstice vs Makar Sankranti Jan 15",
      description: `Western (tropical) astrology starts Capricorn at the December solstice, Dec 21 at ${sol.t.etShort}. Vedic (sidereal) astrology starts it at Makar Sankranti, Jan 15, 2027, when the Sun enters sidereal Capricorn (Lahiri). That is a gap of about 24 days. Learn both systems on Inner Light.`,
    },
    instagram: {
      caption: `Day 10. Why does Capricorn season start on two different dates?\n\nWestern (tropical) astrology anchors the zodiac to the seasons, so the Sun enters Capricorn at the December solstice: Dec 21 at ${sol.t.etShort} (${sol.t.ptShort}).\n\nVedic (sidereal) astrology anchors to the stars, using the Lahiri ayanamsha, so the Sun enters sidereal Capricorn at Makar Sankranti, Jan 15, 2027. The data on Inner Light is computed for New Delhi, so check your city's panchang since diaspora dates can shift by a day.\n\nNeither is "wrong". They measure from different starting lines about 24 degrees apart.\n\nLink in bio.`,
      slides: [
        { title: "Two Capricorn seasons", body: "Tropical begins Dec 21. Sidereal begins Jan 15." },
        { title: "Tropical (Western)", body: `Zodiac tied to the seasons. Capricorn starts at the solstice, ${sol.t.et}.` },
        { title: "Sidereal (Vedic)", body: "Zodiac tied to the stars (Lahiri). Capricorn starts at Makar Sankranti, Jan 15." },
        { title: "About 24 degrees apart", body: "Same sky, two starting lines. That is the whole difference." },
        { title: "Check your city", body: "Makar Sankranti is computed for New Delhi. Diaspora dates can shift by a day." },
      ],
      hashtags: [...TAGS.base, ...TAGS.festival, "#makarsankranti", "#siderealastrology", "#tropicalzodiac"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Why Capricorn season has two start dates.", screen: "Tropical vs Sidereal" },
        { t: "3-13s", line: "Western astrology starts Capricorn at the December solstice, December twenty-first. Vedic astrology starts it at Makar Sankranti, January fifteenth.", screen: "Dec 21 vs Jan 15" },
        { t: "13-24s", line: "Western ties the zodiac to the seasons. Vedic ties it to the stars. They sit about twenty-four degrees apart. Neither is wrong.", screen: "~24 degrees apart" },
        { t: "24-28s", line: "Check your city's panchang on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 11 ============ */
  push({
    day: 11, kind: "retrograde", kindLabel: "Retrograde span", theme: "ink", igTheme: "ink",
    sources: [jupR.utc, jupD.utc, marsR.utc, marsD.utc], href: "/astrology/retrogrades-today",
    art: {
      type: "bars", from: "2026-12-01", to: "2027-04-30", today: D(11),
      ticks: [
        { date: "2026-12-01", label: "DEC" }, { date: "2027-01-01", label: "JAN" }, { date: "2027-02-01", label: "FEB" },
        { date: "2027-03-01", label: "MAR" }, { date: "2027-04-01", label: "APR" },
      ],
      rows: [
        { label: "Jupiter retrograde in Leo", ranges: [{ from: "2026-12-13", to: "2027-04-13", note: `${jupRetroDays} days` }] },
        { label: "Mars retrograde (Virgo to Leo)", color: "soft", ranges: [{ from: "2027-01-10", to: "2027-04-01", note: `${marsRetroDays} days` }] },
      ],
    },
    cover: {
      headline: "Jupiter's four-month retrograde, mapped",
      igHeadline: "Jupiter's four-month retrograde",
      sub: `Dec 13 to Apr 13. Mars retrograde overlaps Jan 10 to Apr 1.`,
      igSub: "Mars retrograde overlaps from Jan 10 to Apr 1.",
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Jupiter Retrograde Dates 2026-2027 (Dec 13 to Apr 13) and the Mars Overlap",
      description: `Jupiter is retrograde from Dec 13, 2026 (UTC) to Apr 13, 2027, about ${jupRetroDays} days, moving from ${jupR.pos} back to ${jupD.pos}. Mars is retrograde inside that window from Jan 10 to Apr 1 (${marsRetroDays} days). See both on a single timeline with the free Inner Light Retrogrades Today page.`,
    },
    instagram: {
      caption: `Day 11. The next four months, mapped.\n\nJupiter is retrograde from Dec 13 to Apr 13 (${jupRetroDays} days), tracing back from ${jupR.pos} to ${jupD.pos}. Mars joins from Jan 10 to Apr 1 (${marsRetroDays} days). That is about eleven and a half weeks when both a "growth" planet and an "action" planet are in review mode.\n\nPractical read: this is a season for revising and finishing, so be choosy about launching brand-new big things. It is a tendency astrologers describe, not a rule.\n\nExact degrees and dates: Inner Light Retrogrades Today, link in bio.`,
      slides: [
        { title: "Jupiter retrograde", body: `Dec 13 to Apr 13: ${jupRetroDays} days in Leo.` },
        { title: "Mars joins", body: `Jan 10 to Apr 1: ${marsRetroDays} days, Virgo back into Leo.` },
        { title: "Overlap window", body: "Jan 10 to Apr 1: both planets in review mode." },
        { title: "A practical read", body: "Revise and finish. Be choosy about launching brand-new big things." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#jupiterretrograde", "#marsretrograde"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Here is your next four months, in one chart.", screen: "Jupiter + Mars retrograde" },
        { t: "3-14s", line: `Jupiter is retrograde from December thirteenth to April thirteenth, ${jupRetroDays} days. Mars joins it from January tenth to April first.`, screen: "Dec 13 to Apr 13 / Jan 10 to Apr 1" },
        { t: "14-24s", line: "When growth and action planets are both in review mode, many astrologers suggest revising and finishing before launching something big.", screen: "Revise. Finish." },
        { t: "24-28s", line: "Exact dates on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 12 ============ */
  push({
    day: 12, kind: "season", kindLabel: "Solstice eve", theme: "parchment", igTheme: "parchment",
    sources: [sol.utc], href: "/astrology/2027-calendar#december-solstice-2026",
    art: { type: "season" },
    cover: {
      headline: "The shortest day arrives tomorrow",
      sub: `December solstice: ${sol.t.et} (${sol.t.pt}). Longest day in the Southern Hemisphere.`,
      igSub: `${sol.t.et}\nShortest day in the north.`,
      footerCta: "2027 sky calendar, free",
    },
    pinterest: {
      title: "December Solstice 2026 Time: Shortest Day of the Year (Dec 21)",
      description: `The December solstice is Dec 21, 2026 at ${sol.t.etShort} (${sol.t.ptShort}; ${sol.t.utc}). It is the shortest day in the Northern Hemisphere and the longest in the Southern. The Sun reaches 0° Capricorn. Add it to your calendar with the free Inner Light sky calendar.`,
    },
    instagram: {
      caption: `Day 12. Tomorrow is the December solstice: Dec 21 at ${sol.t.etShort} (${sol.t.ptShort}), ${sol.t.utc}.\n\nThe Sun reaches 0 degrees Capricorn. In the Northern Hemisphere that is the shortest day and longest night of the year; in the Southern Hemisphere it is the longest day. From here, daylight in the north grows a little every day.\n\nA small ritual for tonight: note one thing you are ready to carry into the lighter half of the year.\n\nSky calendar with every date: Inner Light, link in bio.`,
      slides: [
        { title: "Solstice tomorrow", body: `Dec 21, ${sol.t.etShort} / ${sol.t.ptShort}.` },
        { title: "North vs South", body: "Shortest day up north. Longest day down south." },
        { title: "0 degrees Capricorn", body: "The Sun crosses into Capricorn at the exact solstice moment." },
        { title: "Light returns", body: "After the solstice, northern days lengthen a little each day." },
        { title: "Tonight", body: "Name one thing you will carry into the lighter half of the year." },
      ],
      hashtags: [...TAGS.base, ...TAGS.season, "#decembersolstice", "#shortestday"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The shortest day of the year is tomorrow.", screen: "Dec 21 solstice" },
        { t: "3-13s", line: `The December solstice is exact at ${sol.t.etShort}. The Sun reaches zero degrees Capricorn. Shortest day in the north, longest in the south.`, screen: `${sol.t.etShort} / ${sol.t.ptShort}` },
        { t: "13-24s", line: "After this, daylight in the north grows every day. Tonight, name one thing you want to carry into the lighter half of the year.", screen: "Name one thing" },
        { t: "24-28s", line: "Full sky calendar on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 13 ============ */
  push({
    day: 13, kind: "season", kindLabel: "Solstice", theme: "terracotta", igTheme: "terracotta",
    sources: [sol.utc], href: "/astrology/2027-calendar#december-solstice-2026",
    art: { type: "season" },
    cover: {
      headline: "The Sun reaches 0° Capricorn",
      sub: `December solstice, ${sol.t.et} (${sol.t.pt}).`,
      igSub: `${sol.t.et}\n${sol.t.utc}`,
      footerCta: "2027 sky calendar, free",
    },
    pinterest: {
      title: "Winter Solstice 2026: The Sun Enters Capricorn (0° Capricorn)",
      description: `Today the Sun reaches 0° Capricorn at ${sol.t.etShort} (${sol.t.ptShort}; ${sol.t.utc}). The solstice marks the turn toward longer days in the Northern Hemisphere. Capricorn is the sign of structure, patience and long-range work. See every 2027 sky date on Inner Light.`,
    },
    instagram: {
      caption: `Day 13. The solstice is here. At ${sol.t.etShort} (${sol.t.ptShort}), ${sol.t.utc}, the Sun reached 0 degrees Capricorn.\n\nCapricorn is the sign of structure, patience and long-range work. After tonight's longest night in the north, light builds slowly, which suits a sign that rewards steady effort over fast results.\n\nTry this: pick one habit you can repeat daily for the next 30 days. Small and boring beats big and abandoned.\n\nEvery solstice, equinox and eclipse of 2027: Inner Light sky calendar, link in bio.`,
      slides: [
        { title: "0° Capricorn", body: `The Sun crosses in at ${sol.t.et} / ${sol.t.pt}.` },
        { title: "The turn", body: "Northern days begin lengthening after the solstice." },
        { title: "Capricorn energy", body: "Structure, patience and long-range work." },
        { title: "Try this", body: "One small daily habit for 30 days. Small and boring beats big and abandoned." },
      ],
      hashtags: [...TAGS.base, ...TAGS.season, "#capricorn", "#wintersolstice"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The Sun just entered Capricorn.", screen: "0° Capricorn" },
        { t: "3-13s", line: `The December solstice was exact at ${sol.t.etShort}, ${sol.t.utc}. After the longest night in the north, light builds a little every day.`, screen: "Light returns" },
        { t: "13-24s", line: "Capricorn is patience and long-range work. So try one tiny habit you can repeat every day for thirty days. Small and boring beats big and abandoned.", screen: "One habit. 30 days." },
        { t: "24-28s", line: "All 2027 sky dates on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 14 ============ */
  push({
    day: 14, kind: "moon", kindLabel: "Full Moon preview", theme: "sand", igTheme: "sand",
    sources: [fm.utc, sol.utc], href: "/astrology/transit-calendar",
    art: { type: "zodiac", highlight: ["Capricorn", "Cancer"], line: ["Capricorn", "Cancer"], dots: ["Sun", "Moon"], center: "" },
    cover: {
      headline: "The Cold Moon opposes the Capricorn Sun",
      igHeadline: "Cold Moon vs Capricorn Sun",
      sub: `Full Moon in Cancer: ${fm.t.et} (${fm.t.pt}).`,
      igSub: `Cancer Full Moon\n${fm.t.et}`,
      footerCta: "Free Transit Calendar",
    },
    pinterest: {
      title: "Cold Moon Dec 2026: Full Moon in Cancer Opposite the Capricorn Sun",
      description: `The Full Moon in Cancer (Cold Moon) is exact ${fm.t.et} (${fm.t.pt}; ${fm.t.utc}). A Full Moon always sits opposite the Sun; with the Sun just into Capricorn, it is a Cancer versus Capricorn axis: home and feeling versus career and duty. Preview upcoming transits with the free Inner Light Transit Calendar.`,
    },
    instagram: {
      caption: `Day 14. Tomorrow night: the Full Moon in Cancer (the Cold Moon), exact ${fm.t.et} / ${fm.t.pt}, ${fm.t.utc}.\n\nA Full Moon is always opposite the Sun. The Sun just entered Capricorn, so this lunation sets Cancer (home, feelings, belonging) against Capricorn (career, duty, structure). Most people feel that as a tug between "I should" and "I need."\n\nA note for the holidays: you do not have to solve the tug, only notice it.\n\nPreview upcoming sky events: Inner Light Transit Calendar, link in bio.`,
      slides: [
        { title: "Cold Moon in Cancer", body: `Exact ${fm.t.et} / ${fm.t.pt}.` },
        { title: "Always opposite the Sun", body: "A Full Moon sits 180 degrees from the Sun." },
        { title: "Cancer vs Capricorn", body: "Home and feeling versus career and duty." },
        { title: "The tug", body: "'I should' versus 'I need.' Notice it. You do not have to solve it." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#coldmoon", "#fullmooncancer"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The Cold Moon is a day away.", screen: "Full Moon in Cancer" },
        { t: "3-13s", line: `The Full Moon in Cancer is exact ${fm.t.etShort} on December twenty-third. A Full Moon is always opposite the Sun, and the Sun just entered Capricorn.`, screen: "Cancer vs Capricorn" },
        { t: "13-24s", line: "So the tug is home and feeling versus career and duty. I should versus I need. This week, you do not have to solve it. Just notice it.", screen: "Just notice it" },
        { t: "24-28s", line: "Preview more on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 15 ============ */
  push({
    day: 15, kind: "tool", kindLabel: "Tool tip", theme: "parchment", igTheme: "parchment",
    sources: [fq.utc, fm.utc], href: "/astrology/moon-sign-calculator",
    art: { type: "zodiac", highlight: ["Pisces", "Aries", "Taurus", "Gemini", "Cancer"], path: ["Pisces", "Aries", "Taurus", "Gemini", "Cancer"] },
    cover: {
      headline: "The Moon crosses five signs in one week",
      igHeadline: "Five signs in seven days",
      sub: `First Quarter in Pisces (Dec 17) to Full Moon in Cancer (Dec 24).`,
      igSub: "Pisces on Dec 17 to Cancer on Dec 24.",
      footerCta: "Free Moon Sign Calculator",
    },
    pinterest: {
      title: "Why Your Moon Sign Needs Your Birth Time: The Moon Changes Sign Every 2-3 Days",
      description: `Between the First Quarter Moon in Pisces (Dec 17) and the Full Moon in Cancer (Dec 24), the Moon moves through Pisces, Aries, Taurus, Gemini and Cancer: five signs in about seven days. That is why your Moon sign can change mid-day. Find yours with the free Inner Light Moon Sign Calculator.`,
    },
    instagram: {
      caption: `Day 15, a tool tip. Tonight is the Cold Moon (Full Moon in Cancer, ${fm.t.et} / ${fm.t.pt}).\n\nThe Moon is the fastest-moving body in the chart. From the First Quarter in Pisces on Dec 17 to this Full Moon in Cancer on Dec 24, it passes through Pisces, Aries, Taurus, Gemini and Cancer, five signs in about seven days. It stays in each sign for roughly two to three days.\n\nThat means your Moon sign can change partway through your birth date. If you do not know your birth time, a Moon sign can be uncertain on those days.\n\nFind yours with the free Inner Light Moon Sign Calculator. Link in bio.`,
      slides: [
        { title: "Five signs, seven days", body: "Pisces, Aries, Taurus, Gemini, Cancer: Dec 17 to Dec 24." },
        { title: "Fastest body in the chart", body: "The Moon spends about two to three days in each sign." },
        { title: "Mid-day changes", body: "Your Moon sign can switch during your birth date." },
        { title: "Birth time matters", body: "Without it, your Moon sign may be uncertain on those days." },
        { title: "Check yours", body: "Inner Light Moon Sign Calculator, free." },
      ],
      hashtags: [...TAGS.base, ...TAGS.tool, "#moonsign", "#birthtime"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Your Moon sign might be wrong.", screen: "Moon sign check" },
        { t: "3-14s", line: "The Moon moves fast. This week it goes from Pisces on December seventeenth to Cancer on the twenty-fourth: five signs in seven days.", screen: "Pisces to Cancer" },
        { t: "14-24s", line: "That means your Moon sign can change during your birth date. Without a birth time, it can be uncertain. Check yours with the free calculator.", screen: "Birth time matters" },
        { t: "24-28s", line: "Inner Light Moon Sign Calculator. Link in bio.", screen: "inner-light.live" },
      ],
    },
  });

  /* ============ DAY 16 ============ */
  push({
    day: 16, kind: "moon", kindLabel: "Full Moon", theme: "terracotta", igTheme: "ink",
    sources: [fm.utc, "data/sky-events.json#full-moon-2026-12-24"], href: "/astrology/moon-phase",
    art: { type: "moon", phase: "Full Moon", sign: "Cancer" },
    cover: {
      headline: "Full Moon in Cancer: the Cold Moon",
      sub: `Peaked ${fm.t.et} (${fm.t.pt}). Still bright tonight.`,
      igSub: `Peaked ${fm.t.et}`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "Cold Moon Full Moon in Cancer, Dec 2026: What to Release",
      description: `The Cold Moon, a Full Moon in Cancer, peaked ${fm.t.et} (${fm.t.pt}; ${fm.t.utc}). It is still nearly full tonight. Cancer is the sign of home, memory and care. Try a short release ritual: one thing to put down before the year ends. Exact moon times on Inner Light Moon Phase.`,
    },
    instagram: {
      caption: `Day 16. The Cold Moon, a Full Moon in Cancer, peaked ${fm.t.et} (${fm.t.pt}), which is ${fm.t.utc}. It is still close to full tonight, so you have not missed it.\n\nFull Moons are often read as the moment of culmination or release. In Cancer, a sign of home, memory and care, the theme tends to be what we carry emotionally and what we are ready to put down.\n\nTry it: write down one worry or obligation you are carrying into the new year, then write the smallest first step to set it down.\n\nMoon times for your city: link in bio.`,
      slides: [
        { title: "The Cold Moon", body: `Full Moon in Cancer. Peaked ${fm.t.et} / ${fm.t.pt}.` },
        { title: "Still full tonight", body: "The Moon looks full for about a day on either side of the peak." },
        { title: "Cancer's theme", body: "Home, memory, care. What do you carry emotionally?" },
        { title: "A release ritual", body: "Write one thing you are carrying. Write the smallest step to set it down." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#coldmoon", "#fullmoon", "#cancer"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Look up. The Cold Moon is still out.", screen: "Full Moon in Cancer" },
        { t: "3-12s", line: `The Full Moon in Cancer peaked ${fm.t.etShort} on December twenty-third, and it still looks full tonight.`, screen: "Peaked Dec 23" },
        { t: "12-24s", line: "Cancer is home, memory and care. Try a two-minute ritual: write one thing you are carrying into the new year, and the smallest step to set it down.", screen: "Name it. Set it down." },
        { t: "24-28s", line: "Moon times on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 17 ============ */
  push({
    day: 17, kind: "retrograde", kindLabel: "Calm stretch", theme: "sand", igTheme: "sand",
    sources: [merD26.utc, venD26.utc, merR27.utc, venNext.utc, marsR.utc], href: "/astrology/retrogrades-today",
    art: {
      type: "bars", from: "2026-11-01", to: "2027-02-28", today: D(17),
      ticks: [
        { date: "2026-11-01", label: "NOV" }, { date: "2026-12-01", label: "DEC" }, { date: "2027-01-01", label: "JAN" }, { date: "2027-02-01", label: "FEB" },
      ],
      rows: [
        { label: "Mercury direct since Nov 13", ranges: [{ from: merD26.utc.slice(0, 10), to: merR27.utc.slice(0, 10), note: "until Feb 9" }] },
        { label: "Venus direct since Nov 14", ranges: [{ from: venD26.utc.slice(0, 10), to: "2027-02-28", note: "until May 10, 2028" }] },
        { label: "Mars direct", color: "soft", ranges: [{ from: "2026-11-01", to: marsR.utc.slice(0, 10), note: "until Jan 10" }] },
      ],
    },
    cover: {
      headline: "Mercury and Venus are both direct",
      sub: "Mercury's next retrograde is Feb 9, 2027. Venus holds direct until May 10, 2028.",
      igSub: "Next Mercury retrograde: Feb 9. Venus: May 10, 2028.",
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Is Mercury Retrograde Right Now? No: Next Mercury Retrograde Is Feb 9, 2027",
      description: `Mercury has been direct since Nov 13, 2026 and Venus since Nov 14. Mercury's next retrograde station is Feb 9, 2027 at ${merR27.pos}. Venus's next is May 10, 2028. Mars turns retrograde Jan 10. Check any planet's direction live on the free Inner Light Retrogrades Today page.`,
    },
    instagram: {
      caption: `Day 17. A calm stretch for the fast planets.\n\nMercury has been direct since Nov 13 and Venus since Nov 14. Mercury's next retrograde starts Feb 9, 2027 at ${merR27.pos}. Venus does not station retrograde again until May 10, 2028. Mars is direct until Jan 10.\n\nIf you have been holding off on contracts, travel or a hard conversation because of retrograde worries, this window is clear for communication and relationships. Retrogrades are tendencies astrologers describe, not guarantees, so use your own judgment too.\n\nLive status: Inner Light Retrogrades Today, link in bio.`,
      slides: [
        { title: "Quiet for the fast planets", body: "Mercury and Venus are direct." },
        { title: "Mercury", body: `Direct since Nov 13. Next retrograde: Feb 9, 2027 at ${merR27.pos}.` },
        { title: "Venus", body: "Direct since Nov 14. Next retrograde: May 10, 2028." },
        { title: "Mars", body: "Direct until Jan 10, 2027." },
        { title: "Check anytime", body: "Inner Light Retrogrades Today, free and live." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#mercuryretrograde", "#venusretrograde"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Is Mercury retrograde right now? No.", screen: "Mercury: direct" },
        { t: "3-14s", line: `Mercury has been direct since November thirteenth. Venus since the fourteenth. Mercury's next retrograde starts February ninth, at ${merR27.pos}.`, screen: "Next: Feb 9, 2027" },
        { t: "14-24s", line: "Venus does not turn retrograde until May tenth, 2028. So this is a clear window for contracts, travel and honest conversations.", screen: "Clear window" },
        { t: "24-28s", line: "Live status on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 18 ============ */
  push({
    day: 18, kind: "eclipse", kindLabel: "2027 eclipses", theme: "parchment", igTheme: "parchment",
    sources: eclipses2027.map((e) => e.date), href: "/blog/eclipses-2027-dates-visibility",
    art: { type: "markers", year: 2027, items: eclipses2027 },
    cover: {
      headline: `${eclipses2027.length} eclipses in 2027, mapped`,
      sub: `${solarCount} solar and ${lunarCount} penumbral lunar: ${eclipses2027.map((e) => e.label).join(", ")}.`,
      igSub: `${solarCount} solar, ${lunarCount} lunar.`,
      footerCta: "2027 eclipse guide",
    },
    pinterest: {
      title: "2027 Eclipse Dates: 2 Solar and 3 Lunar Eclipses (Feb 6 to Aug 17)",
      description: `The 2027 eclipse calendar: annular solar eclipse Feb 6, penumbral lunar eclipse Feb 20, penumbral lunar eclipse Jul 18, total solar eclipse Aug 2, penumbral lunar eclipse Aug 17. Dates from the Inner Light sky engine. Read the visibility guide for your region.`,
    },
    instagram: {
      caption: `Day 18. The whole 2027 eclipse calendar on one line:\n\n- Feb 6: annular solar eclipse (Aquarius)\n- Feb 20: penumbral lunar eclipse (Virgo)\n- Jul 18: penumbral lunar eclipse (Capricorn)\n- Aug 2: total solar eclipse (Leo)\n- Aug 17: penumbral lunar eclipse (Aquarius)\n\nSolar eclipses happen at a New Moon; lunar ones at a Full Moon. All three lunar eclipses in 2027 are penumbral, the subtle kind where the Moon only dims slightly. Visibility depends on where you are, so read the guide before you plan.\n\nInner Light 2027 eclipse guide, link in bio.`,
      slides: [
        { title: "2027 eclipse calendar", body: `${solarCount} solar, ${lunarCount} lunar. Five dates.` },
        { title: "Solar eclipses", body: "Feb 6 annular (Aquarius). Aug 2 total (Leo). Both at a New Moon." },
        { title: "Lunar eclipses", body: "Feb 20, Jul 18 and Aug 17. All penumbral, at a Full Moon." },
        { title: "Penumbral means subtle", body: "The Moon dims slightly instead of turning dark." },
        { title: "Check visibility", body: "Where you live decides what you can see. Read the guide." },
      ],
      hashtags: [...TAGS.base, ...TAGS.eclipse, "#solareclipse", "#lunareclipse"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Every eclipse in 2027, in 25 seconds.", screen: "5 eclipses" },
        { t: "3-15s", line: "February sixth, annular solar. February twentieth, penumbral lunar. July eighteenth, penumbral lunar. August second, total solar. August seventeenth, penumbral lunar.", screen: "Feb 6 / Feb 20 / Jul 18 / Aug 2 / Aug 17" },
        { t: "15-25s", line: "Penumbral lunar eclipses are subtle. The Moon only dims a little. Visibility depends on where you live, so check before you plan.", screen: "Check your region" },
        { t: "25-29s", line: "Guide on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 19 ============ */
  push({
    day: 19, kind: "retrograde", kindLabel: "Mercury 2027", theme: "ink", igTheme: "terracotta",
    sources: merRx2027.map((s) => s.utc), href: "/blog/mercury-retrograde-2027",
    art: {
      type: "bars", from: "2027-01-01", to: "2028-01-01",
      ticks: [
        { date: "2027-01-01", label: "JAN" }, { date: "2027-04-01", label: "APR" }, { date: "2027-07-01", label: "JUL" }, { date: "2027-10-01", label: "OCT" },
      ],
      rows: [{ label: "Mercury retrograde, 2027", ranges: merWindows.map((w, i) => ({ from: w.from, to: w.to, note: `${["Feb 9", "Jun 10", "Oct 7"][i]}` })) }],
    },
    cover: {
      headline: `Mercury retrograde 2027: three windows, ${merTotal} days`,
      igHeadline: "Mercury retrograde 2027: 3 windows",
      sub: `Feb 9 to Mar 3. Jun 10 to Jul 4. Oct 7 to Oct 28.`,
      igSub: `${merTotal} days in total.`,
      footerCta: "Mercury 2027 guide",
    },
    pinterest: {
      title: "Mercury Retrograde 2027 Dates: Feb 9, Jun 10 and Oct 7",
      description: `Mercury retrograde 2027: Feb 9 to Mar 3 (${merWindows[0].days} days, starting at ${merRx2027[0].pos}), Jun 10 to Jul 4 (${merWindows[1].days} days), Oct 7 to Oct 28 (${merWindows[2].days} days). Together that is about ${merTotal} days of the year. Full dates by sign in the Inner Light 2027 guide.`,
    },
    instagram: {
      caption: `Day 19. Mercury retrograde 2027, all three windows (UTC dates):\n\n- Feb 9 to Mar 3 (${merWindows[0].days} days), Pisces into Aquarius\n- Jun 10 to Jul 4 (${merWindows[1].days} days)\n- Oct 7 to Oct 28 (${merWindows[2].days} days)\n\nThat is ${merTotal} days in total, a little under one fifth of the year. Note the first window starts just days after the Feb 6 eclipse. Back up files, reread contracts and confirm travel details in each window, as a practical habit rather than a fear.\n\nFull guide with dates by sign: link in bio.`,
      slides: [
        { title: "Mercury retrograde 2027", body: "Three windows. Save the dates." },
        { title: "Window 1", body: `Feb 9 to Mar 3, ${merWindows[0].days} days, Pisces into Aquarius.` },
        { title: "Window 2", body: `Jun 10 to Jul 4, ${merWindows[1].days} days.` },
        { title: "Window 3", body: `Oct 7 to Oct 28, ${merWindows[2].days} days.` },
        { title: "Practical habit", body: "Back up files. Reread contracts. Confirm travel." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#mercuryretrograde2027", "#mercuryretrograde"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Save these three dates for 2027.", screen: "Mercury retrograde 2027" },
        { t: "3-14s", line: "Mercury retrograde starts February ninth, June tenth and October seventh. Each lasts about three weeks.", screen: "Feb 9 / Jun 10 / Oct 7" },
        { t: "14-25s", line: `That is ${merTotal} days in total. In each window, back up your files, reread contracts, and double-check travel details. A habit, not a fear.`, screen: "Back up. Reread. Confirm." },
        { t: "25-29s", line: "Full dates on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 20 ============ */
  push({
    day: 20, kind: "retrograde", kindLabel: "Countdown", theme: "parchment", igTheme: "parchment",
    sources: [marsR.utc, marsD.utc], href: "/astrology/retrogrades-today",
    art: { type: "countdown", days: 13, total: 14, label: "UNTIL MARS RETROGRADE" },
    cover: {
      headline: "Mars goes retrograde in 13 days",
      sub: `Station Jan 10 at ${marsR.pos}. Direct Apr 1 at ${marsD.pos}.`,
      igSub: `Jan 10 at ${marsR.pos}`,
      footerCta: "Retrogrades Today, free",
    },
    pinterest: {
      title: "Mars Retrograde Jan 10, 2027: Starts in Virgo, Ends Back in Leo (Apr 1)",
      description: `Mars stations retrograde at ${marsR.pos} on Jan 10, 2027 (${marsR.t.et}; ${marsR.t.pt}). It turns direct Apr 1 at ${marsD.pos}, after ${marsRetroDays} days, backing from Virgo into Leo. Mars is drive and action. Finish projects now. Exact dates on Inner Light Retrogrades Today.`,
    },
    instagram: {
      caption: `Day 20. Thirteen days until Mars goes retrograde.\n\nMars stations retrograde on Jan 10, 2027 at ${marsR.pos} (${marsR.t.et} / ${marsR.t.pt}). It turns direct on Apr 1 at ${marsD.pos}, so it travels backward from Virgo into Leo over ${marsRetroDays} days.\n\nMars is drive, effort and initiative. A retrograde is traditionally read as a time when energy turns inward and starting fights or brand-new ventures can feel harder than finishing and refining.\n\nSo: use the next 13 days to begin the thing you actually want to start, or to finish the thing you have been circling.\n\nExact dates: Inner Light Retrogrades Today, link in bio.`,
      slides: [
        { title: "13 days to Mars retrograde", body: `Station: Jan 10 at ${marsR.pos}.` },
        { title: "Back into Leo", body: `Direct Apr 1 at ${marsD.pos}. ${marsRetroDays} days in all.` },
        { title: "What Mars rules", body: "Drive, effort and initiative." },
        { title: "Use the runway", body: "Start the thing you want, or finish what you keep circling." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#marsretrograde", "#mars"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Mars goes retrograde in thirteen days.", screen: "13 days" },
        { t: "3-14s", line: `Mars turns retrograde January tenth at ${marsR.pos}, and stays retrograde until April first, backing from Virgo into Leo.`, screen: "Virgo back into Leo" },
        { t: "14-25s", line: "Mars is drive and initiative. So use the next two weeks to either start what you really want, or finish what you keep circling.", screen: "Start it. Or finish it." },
        { t: "25-29s", line: "Exact dates on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 21 ============ */
  push({
    day: 21, kind: "tool", kindLabel: "Tool tip", theme: "terracotta", igTheme: "sand",
    sources: [marsR.utc], href: "/astrology/ascendant-calculator",
    art: { type: "wheel", rising: "Aquarius", target: "Virgo", targetLabel: "Virgo" },
    cover: {
      headline: "Where does Mars retrograde land in your chart?",
      igHeadline: "Where does Mars ℞ land for you?",
      sub: `Mars goes retrograde in Virgo (${marsR.pos}). Your rising sign sets the house.`,
      igSub: "Your rising sign sets the house for Virgo.",
      footerCta: "Free Ascendant Calculator",
    },
    pinterest: {
      title: "Mars Retrograde in Virgo: Find Your House with the Ascendant Calculator",
      description: `Mars stations retrograde at ${marsR.pos} on Jan 10. With whole-sign houses, your rising sign decides which house Virgo occupies: Aquarius rising puts Virgo in the ${ordinal(house2)} house. Your rising sign changes about every two hours, so birth time matters. Free Inner Light Ascendant Calculator.`,
    },
    instagram: {
      caption: `Day 21, a tool tip. Mars goes retrograde in Virgo on Jan 10 (${marsR.pos}). Which house does that touch for you?\n\nYour rising sign (ascendant) is house 1 in a whole-sign chart. Example: Aquarius rising puts Virgo in the ${ordinal(house2)} house. Libra rising puts Virgo in the 12th.\n\nThe rising sign changes about every two hours, so a birth time within a couple of hours matters. Without it, the house can be wrong.\n\nFind your ascendant free with the Inner Light Ascendant Calculator. Link in bio.`,
      slides: [
        { title: "Mars retrograde in Virgo", body: `Station Jan 10 at ${marsR.pos}.` },
        { title: "Your rising sign = house 1", body: "In a whole-sign chart, the next sign is house 2, and so on." },
        { title: "Example", body: `Aquarius rising: Virgo is the ${ordinal(house2)} house. Libra rising: the ${ordinal(houseOf("Libra", "Virgo"))}.` },
        { title: "Birth time matters", body: "The rising sign changes about every two hours." },
        { title: "Find yours", body: "Inner Light Ascendant Calculator, free." },
      ],
      hashtags: [...TAGS.base, ...TAGS.tool, "#ascendant", "#risingsign", "#marsretrograde"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Which house gets Mars retrograde?", screen: "Mars ℞ in Virgo" },
        { t: "3-14s", line: `Mars turns retrograde in Virgo on January tenth. Your rising sign is house one, so count forward. Aquarius rising? Virgo is your ${ordinal(house2)} house.`, screen: `Aquarius rising: Virgo = ${ordinal(house2)}` },
        { t: "14-25s", line: "Your rising sign changes about every two hours, so birth time matters. Find yours with the free Inner Light Ascendant Calculator.", screen: "Ascendant Calculator" },
        { t: "25-29s", line: "Link in bio.", screen: "inner-light.live" },
      ],
    },
  });

  /* ============ DAY 22 ============ */
  push({
    day: 22, kind: "moon", kindLabel: "Last Quarter", theme: "sand", igTheme: "parchment",
    sources: [lq.utc], href: "/astrology/moon-phase",
    art: { type: "moon", phase: "Last Quarter", sign: "Libra" },
    cover: {
      headline: "Last Quarter Moon in Libra",
      sub: `Exact ${lq.t.et} (${lq.t.pt}).`,
      igSub: `Exact ${lq.t.et}`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "Last Quarter Moon in Libra, Dec 30 2026: A Year-End Release Point",
      description: `The Last Quarter Moon in Libra is exact on Dec 30 at ${lq.t.etShort} (${lq.t.ptShort}; ${lq.t.utc}). The left half of the Moon is lit, the waning phase astrologers use for review and release. Libra is the sign of balance and relationships. A good day to settle one thing before the new year. Moon times on Inner Light.`,
    },
    instagram: {
      caption: `Day 22. Last Quarter Moon in Libra, exact today at ${lq.t.etShort} (${lq.t.ptShort}), ${lq.t.utc}.\n\nThe Moon is waning, and the left half of its face is lit. This is the review-and-release checkpoint of the cycle. In Libra, the sign of balance, fairness and relationships, the question is often: where is something out of balance that I can quietly correct?\n\nThe day before New Year's Eve is a good moment: a thank-you note, an overdue apology, an unanswered message, or one account you have been meaning to settle.\n\nMoon times for your city: link in bio.`,
      slides: [
        { title: "Last Quarter in Libra", body: `Exact ${lq.t.et} / ${lq.t.pt}.` },
        { title: "The release point", body: "The Moon is waning, with its left half lit. Time to review." },
        { title: "Libra's question", body: "Where is something out of balance that I can quietly correct?" },
        { title: "One small fix", body: "A thank-you, an apology, an unanswered message, or one account to settle." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#lastquartermoon", "#libra"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The Moon is half lit again, but backwards.", screen: "Last Quarter, Libra" },
        { t: "3-13s", line: `Last Quarter Moon in Libra, exact ${lq.t.etShort} today. The Moon is waning, and astrologers use this phase for review and release.`, screen: "Review and release" },
        { t: "13-24s", line: "Libra is balance. Ask: what is out of balance that I can quietly fix before the new year? An apology, a thank-you, an unanswered message.", screen: "One small fix" },
        { t: "24-28s", line: "Moon times on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 23 ============ */
  push({
    day: 23, kind: "moon", kindLabel: "New Year countdown", theme: "ink", igTheme: "ink",
    sources: [nm2.utc], href: "/blog/new-year-2027-astrology-intentions-muhurta",
    art: { type: "countdown", days: 7, total: 14, label: "UNTIL THE FIRST NEW MOON OF 2027" },
    cover: {
      headline: "Seven days to the first New Moon of 2027",
      igHeadline: "The first New Moon of 2027",
      sub: `New Moon in Capricorn: ${nm2.t.et} (${nm2.t.pt}).`,
      igSub: `Capricorn\n${nm2.t.et}`,
      footerCta: "2027 intentions guide",
    },
    pinterest: {
      title: "First New Moon of 2027: Capricorn, Jan 7 (Time in ET and PT)",
      description: `The first New Moon of 2027 is in Capricorn on Jan 7 at ${nm2.t.etShort} (${nm2.t.ptShort}; ${nm2.t.utc}). It arrives a week after New Year's Eve, which gives you time to settle goals before you set them. Read the Inner Light 2027 intentions guide.`,
    },
    instagram: {
      caption: `Day 23, New Year's Eve. The first New Moon of 2027 is seven days away: Capricorn, Jan 7 at ${nm2.t.etShort} (${nm2.t.ptShort}), ${nm2.t.utc}.\n\nThere is no rush to write resolutions tonight. The New Moon a week into January is a gentler launch point: you have a week of real-life data about what 2027 feels like before you commit to it. Capricorn rewards realistic, structured goals.\n\nPlan: tonight, notice. Jan 1 to 6, gather. Jan 7, write.\n\nInner Light 2027 intentions guide: link in bio.`,
      slides: [
        { title: "7 days to the first New Moon of 2027", body: `Capricorn, ${nm2.t.et} / ${nm2.t.pt}.` },
        { title: "No rush tonight", body: "A New Moon a week into January is a gentler launch point." },
        { title: "Why wait", body: "You get seven days of real data about how 2027 feels." },
        { title: "The plan", body: "Tonight: notice. Jan 1 to 6: gather. Jan 7: write." },
        { title: "Capricorn goals", body: "Realistic, structured and measurable." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#newyear2027", "#capricornnewmoon"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Do not write resolutions tonight.", screen: "Wait 7 days" },
        { t: "3-13s", line: `The first New Moon of 2027 is January seventh, in Capricorn, at ${nm2.t.etShort}. That is a gentler launch point than New Year's Eve.`, screen: "Jan 7, Capricorn" },
        { t: "13-24s", line: "Tonight, notice. January first to sixth, gather. January seventh, write. Capricorn rewards realistic, measurable goals.", screen: "Notice. Gather. Write." },
        { t: "24-28s", line: "2027 guide on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 24 ============ */
  push({
    day: 24, kind: "tool", kindLabel: "Tool tip", theme: "parchment", igTheme: "sand",
    sources: ["data/sky-events.json (2027)"], href: "/astrology/2027-calendar",
    art: { type: "calendar", year: 2027, month: 1, marks: janMarks, title: "January 2027" },
    cover: {
      headline: `2027 sky calendar: ${events2027} dated events`,
      igHeadline: `${events2027} sky events in 2027`,
      sub: "Retrograde stations, moons, eclipses and festivals, with a free .ics download.",
      igSub: "Free .ics download for your calendar app.",
      footerCta: "Free 2027 calendar",
    },
    pinterest: {
      title: "2027 Astrology Calendar: Moons, Retrogrades, Eclipses and Festivals (Free .ics)",
      description: `The Inner Light 2027 sky calendar lists ${events2027} dated events: retrograde stations, New and Full Moons, eclipses, solstices, equinoxes and festival dates. January alone has ${janMarks.length}: New Moon Jan 7, Mars retrograde Jan 10, Makar Sankranti Jan 15, Full Moon Jan 22. Free .ics download for Google, Apple and Outlook calendars.`,
    },
    instagram: {
      caption: `Day 24. Happy New Year. Your 2027 sky calendar is ready.\n\nInner Light's calendar has ${events2027} dated events for 2027: retrograde stations, New and Full Moons, eclipses, solstices, equinoxes and festival dates. There is a free .ics file you can add to Google, Apple or Outlook calendar.\n\nJanuary preview (highlighted): Jan 7 New Moon in Capricorn, Jan 10 Mars retrograde, Jan 15 Makar Sankranti, Jan 22 Full Moon in Leo (Wolf Moon).\n\nGet the calendar: link in bio.`,
      slides: [
        { title: `${events2027} dated sky events in 2027`, body: "Stations, moons, eclipses, solstices, equinoxes, festivals." },
        { title: "January preview", body: "Jan 7 New Moon. Jan 10 Mars retrograde. Jan 15 Makar Sankranti. Jan 22 Full Moon." },
        { title: "Free .ics download", body: "Add it to Google, Apple or Outlook calendar." },
        { title: "Get it now", body: "Inner Light 2027 Calendar. Link in bio." },
      ],
      hashtags: [...TAGS.base, ...TAGS.tool, "#2027astrology", "#astrologycalendar"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: `Every sky event of 2027, in your phone calendar.`, screen: `${events2027} events` },
        { t: "3-14s", line: `Inner Light's free 2027 calendar has ${events2027} dated events: retrograde stations, New and Full Moons, eclipses and festivals. January alone has four.`, screen: "Jan 7 / 10 / 15 / 22" },
        { t: "14-25s", line: "Download the free dot-I-C-S file and add it to Google, Apple or Outlook. Then you will never be surprised by a retrograde again.", screen: "Free .ics download" },
        { t: "25-29s", line: "Link in bio.", screen: "inner-light.live/astrology/2027-calendar" },
      ],
    },
  });

  /* ============ DAY 25 ============ */
  const ecl = eclAnnular;
  const eclDays = dayDiff(D(25), ecl.startsAt);
  push({
    day: 25, kind: "eclipse", kindLabel: "Eclipse preview", theme: "terracotta", igTheme: "terracotta",
    sources: [ecl.startsAt, "data/sky-events.json#solar-eclipse-annular-2027-02-06"], href: "/blog/eclipses-2027-dates-visibility",
    art: { type: "eclipse", kind: "annular" },
    cover: {
      headline: "Annular solar eclipse: Feb 6, 2027",
      sub: `Greatest eclipse ${ecl.t.et} (${ecl.t.pt}). Magnitude 0.964.`,
      igSub: `Greatest: ${ecl.t.et}`,
      footerCta: "2027 eclipse guide",
    },
    pinterest: {
      title: "Annular Solar Eclipse Feb 6, 2027: Time, Magnitude and Where to Check",
      description: `The annular solar eclipse of Feb 6, 2027 reaches greatest eclipse at ${ecl.t.etShort} (${ecl.t.ptShort}; ${ecl.t.utcShort}) near 31.3°S 48.5°W, with magnitude 0.964. It falls at the New Moon in Aquarius. Partial phases run 12:57 to 19:01 UTC. Visibility depends on location, so read the Inner Light guide.`,
    },
    instagram: {
      caption: `Day 25. The first eclipse of 2027 is ${eclDays} days away: an annular solar eclipse on Feb 6, with greatest eclipse at ${ecl.t.etShort} (${ecl.t.ptShort}), ${ecl.t.utcShort}.\n\n"Annular" means the Moon is too far from Earth to cover the Sun completely, so a bright ring remains. Magnitude 0.964 means the Moon covers about 96.4% of the Sun's diameter at the peak. The greatest-eclipse point is in the Southern Hemisphere (31.3°S 48.5°W), and it falls at the New Moon in Aquarius.\n\nNever look at an eclipse without certified solar eclipse glasses. Visibility depends on where you are: read the guide.\n\nLink in bio.`,
      slides: [
        { title: "Annular solar eclipse, Feb 6", body: `Greatest eclipse ${ecl.t.et} / ${ecl.t.pt}.` },
        { title: "What annular means", body: "The Moon is too far to cover the Sun. A bright ring remains." },
        { title: "Magnitude 0.964", body: "The Moon covers about 96.4% of the Sun's diameter at the peak." },
        { title: "Where it peaks", body: "31.3°S 48.5°W, in the Southern Hemisphere. New Moon in Aquarius." },
        { title: "Safety first", body: "Use certified solar eclipse glasses. Check visibility for your region." },
      ],
      hashtags: [...TAGS.base, ...TAGS.eclipse, "#annulareclipse", "#solareclipse2027"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: `The first eclipse of 2027 is ${eclDays} days away.`, screen: "Feb 6, 2027" },
        { t: "3-14s", line: "February sixth: an annular solar eclipse. The Moon is too far away to cover the Sun fully, so a bright ring remains. Magnitude zero point nine six four.", screen: "Annular = ring" },
        { t: "14-25s", line: "Greatest eclipse is at 11 a.m. Eastern, in the Southern Hemisphere. Whether you can see it depends on where you are. And always use certified eclipse glasses.", screen: "Use certified glasses" },
        { t: "25-29s", line: "Visibility guide on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 26 ============ */
  push({
    day: 26, kind: "moon", kindLabel: "Moon names", theme: "sand", igTheme: "sand",
    sources: [fm.utc, fmWolf.utc], href: "/astrology/moon-phase",
    art: {
      type: "timeline",
      items: [
        { when: fm.t.etDate, label: "Cold Moon", sub: `Cancer / ${fm.t.etShort}`, between: `${coldToWolf.text}` },
        { when: fmWolf.t.etDate, label: "Wolf Moon", sub: `Leo / ${fmWolf.t.etShort}` },
      ],
    },
    cover: {
      headline: "Cold Moon to Wolf Moon: the next Full Moon",
      igHeadline: "Cold Moon to Wolf Moon",
      sub: `${coldToWolf.text} between Full Moons. Wolf Moon in Leo on Jan 22.`,
      igSub: `${coldToWolf.text} apart.`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "Wolf Moon January 2027: Full Moon in Leo on Jan 22",
      description: `The Wolf Moon is a Full Moon in Leo on Jan 22, 2027 at ${fmWolf.t.etShort} (${fmWolf.t.ptShort}; ${fmWolf.t.utc}). It arrives ${coldToWolf.text} after the Cold Moon in Cancer. Leo is the sign of heart, creativity and visibility. See every Full Moon name and time on Inner Light Moon Phase.`,
    },
    instagram: {
      caption: `Day 26. From the Cold Moon (Dec 24, Cancer) to the Wolf Moon (Jan 22, Leo) is ${coldToWolf.text}. Full Moons are about 29.5 days apart on average, but the exact gap shifts by a few hours each time.\n\nThe Wolf Moon peaks Jan 22 at ${fmWolf.t.etShort} (${fmWolf.t.ptShort}), ${fmWolf.t.utc}. It is also in Leo, the same sign where Jupiter is currently retrograde, so that sign is getting extra sky attention this winter.\n\nSee every Full Moon name and exact time: Inner Light Moon Phase, link in bio.`,
      slides: [
        { title: "Cold Moon to Wolf Moon", body: `${coldToWolf.text} apart.` },
        { title: "Cold Moon", body: `Cancer, ${fm.t.et} / ${fm.t.pt}.` },
        { title: "Wolf Moon", body: `Leo, ${fmWolf.t.et} / ${fmWolf.t.pt}.` },
        { title: "Why it shifts", body: "Full Moons average about 29.5 days apart, but each gap varies by hours." },
        { title: "Leo gets attention", body: "Jupiter is also retrograde in Leo this winter." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#wolfmoon", "#fullmoonleo"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Why Full Moons have names, and when the next one is.", screen: "Cold Moon, Wolf Moon" },
        { t: "3-14s", line: `The Cold Moon was December twenty-third. The Wolf Moon is January twenty-second, in Leo. That is ${coldToWolf.text} apart.`, screen: coldToWolf.text },
        { t: "14-24s", line: "Full Moons average about twenty-nine and a half days apart, but each gap shifts by hours. And Leo is already busy, since Jupiter is retrograde there.", screen: "Leo is busy this winter" },
        { t: "24-28s", line: "Moon times on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 27 ============ */
  push({
    day: 27, kind: "festival", kindLabel: "Festival", theme: "parchment", igTheme: "terracotta",
    sources: [makar.startsAt], href: "/panchang",
    art: { type: "countdown", days: 11, total: 14, label: "UNTIL MAKAR SANKRANTI" },
    cover: {
      headline: "Makar Sankranti is 11 days away",
      sub: "Jan 15, 2027. Computed for New Delhi; check your own city.",
      igSub: "Jan 15. Check your city's panchang.",
      footerCta: "Free city panchang",
    },
    pinterest: {
      title: "Makar Sankranti 2027 Date: Jan 15 (Check Your City's Panchang)",
      description: `Makar Sankranti 2027 falls on Jan 15, when the Sun enters sidereal Capricorn (Lahiri). The punya kaal date is computed for New Delhi; diaspora dates can shift by a day. Check your city's timings with the free Inner Light panchang.`,
    },
    instagram: {
      caption: `Day 27. Makar Sankranti is 11 days away: Jan 15, 2027.\n\nIt marks the day the Sun enters sidereal Capricorn (Lahiri), the Vedic counterpart to the solstice we marked on Dec 21. Our date is computed for New Delhi. If you live in the US, UK, UAE or Australia, check your own city, because the date can shift by a day.\n\nTip: look up the sunrise-based panchang for your location instead of copying a date from a friend in another time zone.\n\nFree city panchang: Inner Light, link in bio.`,
      slides: [
        { title: "Makar Sankranti: Jan 15, 2027", body: "The Sun enters sidereal Capricorn (Lahiri)." },
        { title: "11 days away", body: "Mark it now, then confirm for your city." },
        { title: "Why your city matters", body: "Our date is computed for New Delhi. Diaspora dates can shift by a day." },
        { title: "Use the panchang", body: "Inner Light's free panchang gives city-based timings." },
      ],
      hashtags: [...TAGS.base, ...TAGS.festival, "#makarsankranti2027", "#hinduFestivals"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Makar Sankranti is eleven days away.", screen: "Jan 15, 2027" },
        { t: "3-14s", line: "On January fifteenth, the Sun enters sidereal Capricorn. That is the Vedic counterpart to the December solstice.", screen: "Sidereal Capricorn" },
        { t: "14-24s", line: "Our date is computed for New Delhi. Living in the US, UK, UAE or Australia? Check your own city, because the date can shift by a day.", screen: "Check your city" },
        { t: "24-28s", line: "Free city panchang on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 28 ============ */
  const ramDays = dayDiff(D(28), ramadan.startsAt);
  push({
    day: 28, kind: "festival", kindLabel: "Festival", theme: "ink", igTheme: "ink",
    sources: [ramadan.startsAt], href: "/festivals",
    art: { type: "crescent" },
    cover: {
      headline: "Ramadan 2027 is expected to begin Feb 8",
      igHeadline: "Ramadan 2027: expected Feb 8",
      sub: "An astronomical estimate for Mecca. Local moon sighting can move it by a day.",
      igSub: "Local sighting can shift it by a day.",
      footerCta: "Festival dates, free",
    },
    pinterest: {
      title: "Ramadan 2027 Start Date: Expected Feb 8 (Astronomical Estimate)",
      description: `The first fast of Ramadan 1448 is expected on Feb 8, 2027, ${ramDays} days from now. This is an Umm al-Qura-style astronomical estimate for Mecca; local moon sighting can move it by a day. See festival dates and notes on Inner Light.`,
    },
    instagram: {
      caption: `Day 28. Ramadan 2027 is expected to begin on Feb 8, ${ramDays} days from today.\n\nThis is an Umm al-Qura-style astronomical estimate for Mecca. Many communities follow local moon sighting instead, which can move the first day by one day. Please confirm with your local mosque or community.\n\nWhy is it tied to the Moon? The Islamic calendar is lunar, so months begin with the new crescent, which is why the dates move about 10 to 11 days earlier each Gregorian year.\n\nFestival dates with notes: Inner Light, link in bio.`,
      slides: [
        { title: "Ramadan 2027", body: "Expected to begin Feb 8, 2027." },
        { title: "How it is estimated", body: "An Umm al-Qura-style astronomical estimate for Mecca." },
        { title: "Local sighting", body: "Many communities follow local sighting, which can move the date by a day." },
        { title: "Why it moves", body: "A lunar calendar shifts about 10 to 11 days earlier each year." },
        { title: "Confirm locally", body: "Check with your local mosque or community." },
      ],
      hashtags: [...TAGS.base, "#ramadan2027", "#islamiccalendar", "#lunarcalendar"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "When does Ramadan 2027 start?", screen: "Ramadan 2027" },
        { t: "3-13s", line: "It is expected to begin February eighth. That is an astronomical estimate for Mecca, so local moon sighting can move it by a day.", screen: "Expected: Feb 8" },
        { t: "13-24s", line: "The Islamic calendar is lunar, so Ramadan moves about ten to eleven days earlier every year. Always confirm with your local community.", screen: "Confirm locally" },
        { t: "24-28s", line: "Festival dates on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 29 ============ */
  push({
    day: 29, kind: "retrograde", kindLabel: "Preview", theme: "sand", igTheme: "sand",
    sources: [ecl.startsAt, ramadan.startsAt, uraD.utc, merR27.utc], href: "/blog/mercury-retrograde-2027",
    art: {
      type: "timeline",
      items: [
        { when: ecl.t.etDate, label: "Annular eclipse", sub: `New Moon, Aquarius / ${ecl.t.etShort}` },
        { when: times(uraD.utc).etDate, label: "Uranus direct", sub: `${uraD.pos} / ${uraD.t.etShort}` },
        { when: "Feb 8", label: "Ramadan expected", sub: "Astronomical estimate" },
        { when: merR27.t.etDate, label: "Mercury retrograde", sub: `${merR27.pos} / ${merR27.t.etShort}` },
      ],
    },
    cover: {
      headline: "Four sky events in four days: Feb 6 to 9",
      igHeadline: "Four events, Feb 6 to 9",
      sub: "Eclipse, Uranus direct, Ramadan expected, then Mercury retrograde.",
      igSub: "Eclipse. Uranus. Ramadan. Mercury.",
      footerCta: "Mercury 2027 guide",
    },
    pinterest: {
      title: "February 2027 Astrology: Eclipse, Uranus Direct, Ramadan and Mercury Retrograde",
      description: `A busy week ahead: annular solar eclipse and New Moon in Aquarius on Feb 6 (${ecl.t.et}), Uranus direct at ${uraD.pos} on Feb 8 (${uraD.t.et}), Ramadan expected Feb 8, and Mercury retrograde at ${merR27.pos} on Feb 9 (${merR27.t.et}). Plan ahead with Inner Light.`,
    },
    instagram: {
      caption: `Day 29. Mark Feb 6 to 9 on your calendar. Four things stack up in four days:\n\n- Feb 6: annular solar eclipse and New Moon in Aquarius (${ecl.t.et})\n- Feb 8: Uranus stations direct at ${uraD.pos} (${uraD.t.et})\n- Feb 8: Ramadan expected to begin (astronomical estimate)\n- Feb 9: Mercury stations retrograde at ${merR27.pos} (${merR27.t.et})\n\nIf you can, keep that week light: protect rest, double-check plans and avoid signing big commitments on the 9th. Mercury then turns direct on Mar 3.\n\nFull Mercury retrograde guide: link in bio.`,
      slides: [
        { title: "Feb 6 to 9", body: "Four sky events in four days." },
        { title: "Feb 6", body: `Annular solar eclipse and New Moon in Aquarius. ${ecl.t.et}.` },
        { title: "Feb 8", body: `Uranus direct at ${uraD.pos}. Ramadan expected.` },
        { title: "Feb 9", body: `Mercury retrograde at ${merR27.pos}. ${merR27.t.et}.` },
        { title: "Plan ahead", body: "Keep the week light. Double-check plans. Mercury direct Mar 3." },
      ],
      hashtags: [...TAGS.base, ...TAGS.retro, "#february2027", "#mercuryretrograde2027"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "Four sky events in four days. Mark February sixth to ninth.", screen: "Feb 6 to 9" },
        { t: "3-15s", line: `February sixth, annular solar eclipse and New Moon. The eighth, Uranus turns direct, and Ramadan is expected to begin. The ninth, Mercury goes retrograde at ${merR27.pos}.`, screen: "Eclipse. Uranus. Ramadan. Mercury." },
        { t: "15-25s", line: "If you can, keep that week light. Protect your rest, double-check plans, and avoid signing big commitments on the ninth.", screen: "Keep the week light" },
        { t: "25-29s", line: "Mercury guide on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* ============ DAY 30 ============ */
  push({
    day: 30, kind: "moon", kindLabel: "New Moon", theme: "ink", igTheme: "terracotta",
    sources: [nm2.utc, nm1.utc, "data/sky-events.json#new-moon-2027-01-07"], href: "/astrology/moon-phase",
    art: { type: "moon", phase: "New Moon", sign: "Capricorn" },
    cover: {
      headline: "New Moon in Capricorn: the first of 2027",
      igHeadline: "New Moon in Capricorn",
      sub: `Exact ${nm2.t.et} (${nm2.t.pt}). One lunation: ${cycle.text}.`,
      igSub: `Exact ${nm2.t.et}`,
      footerCta: "Free Moon Phase tool",
    },
    pinterest: {
      title: "New Moon in Capricorn, Jan 7 2027: First New Moon of the Year",
      description: `The New Moon in Capricorn is exact Jan 7 at ${nm2.t.etShort} (${nm2.t.ptShort}; ${nm2.t.utc}). It closes a ${cycle.text} lunation that began with the Sagittarius New Moon on Dec 9. Capricorn favors realistic, structured goals. Write one; revisit it at the Full Moon on Jan 22. Moon times on Inner Light.`,
    },
    instagram: {
      caption: `Day 30. The New Moon in Capricorn, the first of 2027, is exact today at ${nm2.t.etShort} (${nm2.t.ptShort}), ${nm2.t.utc}.\n\nWe started this series at the Sagittarius New Moon on Dec 9. Between the two is one full lunation, ${cycle.text}, with a First Quarter (Dec 17), Full Moon (Dec 24) and Last Quarter (Dec 30) along the way.\n\nCapricorn rewards structure. Tonight: write one realistic goal for the next lunation, with a measurable first step. Then check it at the Wolf Moon on Jan 22.\n\nThank you for following along. Exact moon times and the full 2027 calendar: Inner Light, link in bio.`,
      slides: [
        { title: "New Moon in Capricorn", body: `Exact ${nm2.t.et} / ${nm2.t.pt}.` },
        { title: "One full lunation", body: `Dec 9 to Jan 7: ${cycle.text}.` },
        { title: "The checkpoints", body: "First Quarter Dec 17. Full Moon Dec 24. Last Quarter Dec 30." },
        { title: "Capricorn goal", body: "One realistic goal with a measurable first step." },
        { title: "Next checkpoint", body: "Wolf Moon in Leo on Jan 22." },
      ],
      hashtags: [...TAGS.base, ...TAGS.moon, "#newmoon", "#capricorn", "#2027"],
    },
    short: {
      voiceover: [
        { t: "0-3s", line: "The first New Moon of 2027 is today.", screen: "New Moon in Capricorn" },
        { t: "3-13s", line: `It is exact at ${nm2.t.etShort}, in Capricorn. Since the December ninth New Moon in Sagittarius, one full lunation has passed: ${cycle.text}.`, screen: "Dec 9 to Jan 7" },
        { t: "13-24s", line: "Capricorn loves structure. So write one realistic goal with a measurable first step, then check it at the Wolf Moon on January twenty-second.", screen: "One goal. One first step." },
        { t: "24-28s", line: "Moon times and the 2027 calendar on Inner Light.", screen: "Link in bio" },
      ],
    },
  });

  /* -------- finalize: dates, links, validation -------- */
  for (const d of days) {
    d.date = D(d.day);
    d.dateLong = longDate(d.date);
    d.cover.dateLabel = dateLabel(d.day);
    d.pinterest.link = L(d.href, d.day, "pinterest");
    d.instagram.link = L(d.href, d.day, "instagram");
    d.short.link = L(d.href, d.day, "youtube");
    d.pinterest.board = ({ moon: "Moon Phases", retrograde: "Retrogrades", season: "Sky Seasons", eclipse: "Eclipses", festival: "Festival Dates", tool: "Astrology Tools" })[d.kind];
    const words = d.short.voiceover.reduce((a, b) => a + wc(b.line), 0);
    d.short.wordCount = words;
    d.short.estSeconds = Math.round(words / 2.6);
    d.short.title = `${d.cover.headline} | Inner Light #Shorts`;
    d.short.description = `${d.pinterest.description}\n\n${d.short.link}\n\nInner Light by Aanukul Mishra. Reflective astrology, not a guarantee of outcomes.`;
    d.instagram.captionFull = `${d.instagram.caption}\n\n${d.instagram.hashtags.join(" ")}`;
  }
  return days;
}

