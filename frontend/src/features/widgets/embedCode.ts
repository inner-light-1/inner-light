import { site } from "@/shared/config/site";
import { widgetCreditHref } from "@/features/widgets/widgetParams";

export type WidgetEmbedPath =
  | "/widgets/moon-phase"
  | "/widgets/horoscope"
  | "/widgets/retrogrades"
  | "/widgets/festival"
  | "/widgets/compatibility"
  | "/widgets/life-path"
  | "/widgets/sky-status";

export function widgetEmbedSrc(path: WidgetEmbedPath, query?: string): string {
  const base = `${site.url}${path}`;
  return query ? `${base}?${query}` : base;
}

/**
 * Measured intrinsic heights at width 320 (stretch collapsed), before cushion:
 * retrogrades ≈ 349; festival ≈ 223; compatibility ≈ 442; life-path (with result) ≈ 330.
 * Suggested iframe heights add a small cushion so attribution is not clipped.
 */
export const MOON_PHASE_EMBED = { width: 320, height: 280 } as const;
export const HOROSCOPE_EMBED = { width: 320, height: 540 } as const;
export const RETROGRADES_EMBED = { width: 320, height: 370 } as const;
export const FESTIVAL_EMBED = { width: 320, height: 250 } as const;
export const COMPATIBILITY_EMBED = { width: 320, height: 470 } as const;
export const LIFE_PATH_EMBED = { width: 320, height: 360 } as const;
/** Moon phase + Mercury status; estimated ≈ 380 at width 320 (retrograde case, 3-line station note) plus cushion. */
export const SKY_STATUS_EMBED = { width: 320, height: 420 } as const;

function iframeAndCredit(opts: {
  src: string;
  title: string;
  width: number;
  height: number;
  creditHref: string;
  creditLabel: string;
}): string {
  const { src, title, width, height, creditHref, creditLabel } = opts;
  return [
    `<iframe src="${src}" title="${title}" width="${width}" height="${height}" loading="lazy" style="border:0;max-width:100%"></iframe>`,
    `<p style="font-size:12px;margin:4px 0"><a href="${creditHref}">${creditLabel}</a></p>`,
  ].join("\n");
}

export function moonPhaseEmbedCode(): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/moon-phase"),
    title: "Moon phase by Inner Light",
    ...MOON_PHASE_EMBED,
    creditHref: widgetCreditHref(`${site.url}/astrology/moon-phase`, "moon-phase"),
    creditLabel: "Moon phase by Inner Light",
  });
}

export function horoscopeEmbedCode(signSlug = "aries", signLabel = "Aries"): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/horoscope", `sign=${signSlug}`),
    title: `${signLabel} horoscope by Inner Light`,
    ...HOROSCOPE_EMBED,
    creditHref: widgetCreditHref(`${site.url}/astrology/horoscope/${signSlug}`, "horoscope"),
    creditLabel: `${signLabel} horoscope by Inner Light`,
  });
}

export function retrogradesEmbedCode(): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/retrogrades"),
    title: "Retrogrades today by Inner Light",
    ...RETROGRADES_EMBED,
    creditHref: widgetCreditHref(`${site.url}/astrology/retrogrades-today`, "retrogrades"),
    creditLabel: "Retrogrades today by Inner Light",
  });
}

export function festivalEmbedCode(): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/festival"),
    title: "Next festival by Inner Light",
    ...FESTIVAL_EMBED,
    creditHref: widgetCreditHref(`${site.url}/festivals`, "festival"),
    creditLabel: "Festivals by Inner Light",
  });
}

export function compatibilityEmbedCode(): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/compatibility", "a=aries&b=taurus"),
    title: "Aries and Taurus compatibility by Inner Light",
    ...COMPATIBILITY_EMBED,
    creditHref: widgetCreditHref(
      `${site.url}/astrology/compatibility/aries-taurus`,
      "compatibility",
    ),
    creditLabel: "Aries and Taurus compatibility by Inner Light",
  });
}

export function lifePathEmbedCode(): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/life-path"),
    title: "Life Path number by Inner Light",
    ...LIFE_PATH_EMBED,
    creditHref: widgetCreditHref(`${site.url}/numerology/life-path-calculator`, "life-path"),
    creditLabel: "Life Path calculator by Inner Light",
  });
}

/**
 * Combined moon phase + Mercury retrograde/direct status.
 * Pass `theme: "dark"` for the dark palette; light is the default and omitted from the URL.
 */
export function skyStatusEmbedCode(opts: { theme?: "light" | "dark" } = {}): string {
  return iframeAndCredit({
    src: widgetEmbedSrc("/widgets/sky-status", opts.theme === "dark" ? "theme=dark" : undefined),
    title: "Moon phase and Mercury status by Inner Light",
    ...SKY_STATUS_EMBED,
    creditHref: widgetCreditHref(`${site.url}/embed`, "sky-status"),
    creditLabel: "Moon phase and Mercury status by Inner Light",
  });
}
