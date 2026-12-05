// Tiny SVG helpers + Inner Light brand tokens (mirrors tailwind.config.ts hex values).

export const SERIF = "Newsreader, Georgia, 'Times New Roman', serif";
export const SANS = "Inter, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Brand tokens copied from tailwind.config.ts (no purple anywhere). */
export const BRAND = {
  primary: "#7a2e0c",
  primaryContainer: "#994522",
  background: "#fdf8f5",
  onSurface: "#1c1b1a",
  onSurfaceVariant: "#55433c",
  primaryFixed: "#ffdbce",
  primaryFixedDim: "#ffb59a",
  secondaryContainer: "#fea682",
  outlineVariant: "#dbc1b8",
  hairline: "#ECDCD2",
  surfaceContainer: "#f2edea",
  tertiaryFixed: "#eee0d8",
  tertiaryFixedDim: "#d1c4bc",
  inverseSurface: "#32302e",
};

export const THEMES = {
  parchment: {
    name: "parchment",
    bg: BRAND.background,
    fg: BRAND.onSurface,
    muted: BRAND.onSurfaceVariant,
    accent: BRAND.primary,
    accent2: BRAND.primaryContainer,
    soft: BRAND.primaryFixed,
    line: BRAND.outlineVariant,
    panel: BRAND.surfaceContainer,
    lit: BRAND.primaryContainer,
    dark: BRAND.hairline,
    onAccent: BRAND.background,
  },
  terracotta: {
    name: "terracotta",
    bg: BRAND.primary,
    fg: BRAND.background,
    muted: BRAND.primaryFixed,
    accent: BRAND.primaryFixedDim,
    accent2: BRAND.secondaryContainer,
    soft: BRAND.primaryContainer,
    line: "#b0603f",
    panel: "#6a2709",
    lit: BRAND.background,
    dark: "#5a2008",
    onAccent: BRAND.primary,
  },
  sand: {
    name: "sand",
    bg: BRAND.surfaceContainer,
    fg: BRAND.onSurface,
    muted: BRAND.onSurfaceVariant,
    accent: BRAND.primaryContainer,
    accent2: BRAND.primary,
    soft: BRAND.tertiaryFixed,
    line: BRAND.tertiaryFixedDim,
    panel: BRAND.background,
    lit: BRAND.primary,
    dark: "#ded9d6",
    onAccent: BRAND.background,
  },
  ink: {
    name: "ink",
    bg: BRAND.onSurface,
    fg: BRAND.background,
    muted: BRAND.tertiaryFixedDim,
    accent: BRAND.primaryFixedDim,
    accent2: BRAND.secondaryContainer,
    soft: BRAND.inverseSurface,
    line: "#4d453f",
    panel: "#262423",
    lit: BRAND.primaryFixed,
    dark: BRAND.inverseSurface,
    onAccent: BRAND.onSurface,
  },
};

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const n = (v) => Math.round(v * 100) / 100;

export function text(str, x, y, o = {}) {
  const {
    size = 24,
    fill = "#000",
    anchor = "start",
    weight = 400,
    family = SANS,
    spacing = 0,
    italic = false,
    opacity = 1,
    transform = "",
    halo = "",
  } = o;
  const haloAttr = halo ? ` stroke="${halo}" stroke-width="${n(size * 0.3)}" stroke-linejoin="round" paint-order="stroke"` : "";
  return `<text x="${n(x)}" y="${n(y)}" font-family="${family}" font-size="${n(size)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${
    spacing ? ` letter-spacing="${spacing}"` : ""
  }${italic ? ' font-style="italic"' : ""}${opacity !== 1 ? ` opacity="${opacity}"` : ""}${transform ? ` transform="${transform}"` : ""}${haloAttr}>${esc(str)}</text>`;
}

/** Rough text width (em fraction) for wrapping; conservative for Georgia-like serifs. */
const SERIF_EM = 0.53;
const SANS_EM = 0.56;
export const measure = (str, size, family = SERIF) => str.length * size * (family === SERIF ? SERIF_EM : SANS_EM);

export function wrap(str, maxWidth, size, family = SERIF) {
  const words = String(str).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (measure(next, size, family) <= maxWidth || !cur) cur = next;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Largest font size (from a ladder) whose wrapped text fits maxLines within maxWidth. */
export function fitHeadline(str, maxWidth, maxLines, sizes, family = SERIF) {
  for (const size of sizes) {
    const lines = wrap(str, maxWidth, size, family);
    const widest = Math.max(...lines.map((l) => measure(l, size, family)));
    if (lines.length <= maxLines && widest <= maxWidth * 1.0) return { size, lines };
  }
  const size = sizes[sizes.length - 1];
  return { size, lines: wrap(str, maxWidth, size, family).slice(0, maxLines) };
}

export const polar = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

/** Annular sector path between radii r1<r2 and angles a0<a1 (degrees, clockwise, 0 = right). */
export function sector(cx, cy, r1, r2, a0, a1) {
  const [x1, y1] = polar(cx, cy, r2, a0);
  const [x2, y2] = polar(cx, cy, r2, a1);
  const [x3, y3] = polar(cx, cy, r1, a1);
  const [x4, y4] = polar(cx, cy, r1, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${n(x1)},${n(y1)} A${n(r2)},${n(r2)} 0 ${large} 1 ${n(x2)},${n(y2)} L${n(x3)},${n(y3)} A${n(r1)},${n(r1)} 0 ${large} 0 ${n(x4)},${n(y4)} Z`;
}

export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const ABBR = ["ARI", "TAU", "GEM", "CAN", "LEO", "VIR", "LIB", "SCO", "SAG", "CAP", "AQU", "PIS"];

export function signIndex(name) {
  const i = SIGNS.findIndex((s) => s.toLowerCase() === String(name).toLowerCase());
  if (i < 0) throw new Error(`Unknown sign: ${name}`);
  return i;
}

/** Whole-sign house number of `target` sign when `rising` sign is the 1st house. */
export function houseOf(rising, target) {
  return ((signIndex(target) - signIndex(rising) + 12) % 12) + 1;
}

export function ordinal(k) {
  const s = ["th", "st", "nd", "rd"];
  const v = k % 100;
  return `${k}${s[(v - 20) % 10] || s[v] || s[0]}`;
}
