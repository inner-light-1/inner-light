// Pinterest (1000x1500) and Instagram cover (1080x1080) layouts, drawn as pure SVG.
import { renderArt } from "./art.mjs";
import { SANS, SERIF, THEMES, esc, fitHeadline, n, polar, text, wrap, measure } from "./svg.mjs";

/** Cheap paper-grain: a tiling pattern of deterministic specks (fast to rasterize). */
function grain(id, th) {
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let dots = "";
  for (let i = 0; i < 90; i++) {
    dots += `<circle cx="${n(rnd() * 160)}" cy="${n(rnd() * 160)}" r="${n(0.5 + rnd() * 0.9)}" fill="${th.fg}"/>`;
  }
  return `<pattern id="${id}" width="160" height="160" patternUnits="userSpaceOnUse">${dots}</pattern>`;
}

function wordmark(x, y, th, size = 22) {
  let rays = "";
  const cx = x + size * 0.55;
  const cy = y - size * 0.35;
  for (let i = 0; i < 8; i++) {
    const [x1, y1] = polar(cx, cy, size * 0.42, i * 45);
    const [x2, y2] = polar(cx, cy, size * 0.64, i * 45);
    rays += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${th.accent2}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return `${rays}<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(size * 0.26)}" fill="${th.accent}"/>${text("INNER LIGHT", x + size * 1.5, y, {
    size,
    fill: th.fg,
    weight: 700,
    spacing: 5,
  })}`;
}

function frame(W, H, th, inset) {
  return `<rect x="${inset}" y="${inset}" width="${W - inset * 2}" height="${H - inset * 2}" rx="6" fill="none" stroke="${th.line}" stroke-width="2"/>`;
}

function chip(label, x, y, th, size = 22) {
  const spacing = 3;
  const w = label.length * (size * 0.74 + spacing) + size * 2;
  return `<rect x="${n(x)}" y="${n(y - size * 1.25)}" width="${n(w)}" height="${n(size * 1.9)}" rx="${n(size * 0.95)}" fill="${th.accent}"/>${text(label, x + w / 2 + spacing / 2, y + size * 0.1, {
    size,
    fill: th.onAccent,
    anchor: "middle",
    weight: 700,
    spacing,
  })}`;
}

/** Wrap each "\n"-separated paragraph; returns flat list of lines. */
function paragraphs(str, maxWidth, size, family = SANS) {
  return String(str)
    .split("\n")
    .flatMap((p) => wrap(p, maxWidth, size, family));
}

function pickSize(str, maxWidth, maxLines, sizes, family = SANS) {
  for (const s of sizes) {
    const lines = paragraphs(str, maxWidth, s, family);
    if (lines.length <= maxLines) return { size: s, lines };
  }
  const s = sizes[sizes.length - 1];
  return { size: s, lines: paragraphs(str, maxWidth, s, family).slice(0, maxLines) };
}

function lines(arr, x, y, size, lh, o) {
  return arr.map((l, i) => text(l, x, y + i * lh, { size, ...o })).join("");
}

export function pinterestSvg(day, theme = day.theme) {
  const th = THEMES[theme];
  const W = 1000;
  const H = 1500;
  // Lay out bottom-up so the headline/sub never collide with the footer, then give the art whatever room is left.
  const head = fitHeadline(day.cover.headline, 840, 3, [104, 96, 88, 80, 72, 68, 64]);
  const sub = pickSize(day.cover.sub, 840, 3, [32, 30, 28, 26, 24]);
  const lh = head.size * 1.08;
  const subLh = sub.size * 1.4;
  const subY = H - 168 - (sub.lines.length - 1) * subLh;
  const headBottom = subY - sub.size - 34;
  const headTop = headBottom - (head.lines.length - 1) * lh;
  const artTop = 250;
  const artBottom = headTop - head.size * 0.78 - 20;
  const artS = Math.min(640, artBottom - artTop);
  const artCy = (artTop + artBottom) / 2;
  void measure;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${grain("grain", th)}</defs>
  <rect width="${W}" height="${H}" fill="${th.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grain)" opacity="${th.name === "parchment" || th.name === "sand" ? 0.1 : 0.12}"/>
  ${frame(W, H, th, 34)}
  ${wordmark(80, 108, th, 24)}
  ${text(day.cover.dateLabel.toUpperCase(), W - 80, 108, { size: 22, fill: th.muted, anchor: "end", weight: 600, spacing: 3 })}
  <line x1="80" y1="140" x2="${W - 80}" y2="140" stroke="${th.line}" stroke-width="2"/>
  ${chip(day.kindLabel.toUpperCase(), 80, 212, th, 20)}
  ${renderArt(day.art, 500, artCy, artS, th)}
  ${lines(head.lines, 80, headTop, head.size, lh, { fill: th.fg, family: SERIF, weight: 400 })}
  ${lines(sub.lines, 80, subY, sub.size, subLh, { fill: th.muted, weight: 500 })}
  <line x1="80" y1="${H - 128}" x2="${W - 80}" y2="${H - 128}" stroke="${th.line}" stroke-width="2"/>
  ${text(day.cover.footerCta, 80, H - 78, { size: 26, fill: th.accent, weight: 700 })}
  ${text("inner-light.live", W - 80, H - 78, { size: 26, fill: th.muted, anchor: "end", weight: 600, spacing: 1 })}
  <title>${esc(day.pinterest.title)}</title>
</svg>`;
}

export function instagramSvg(day, theme = day.igTheme ?? day.theme) {
  const th = THEMES[theme];
  const W = 1080;
  const H = 1080;
  const head = fitHeadline(day.cover.igHeadline ?? day.cover.headline, 920, 3, [96, 90, 84, 78, 72, 66, 60]);
  const lh = head.size * 1.08;
  const slides = day.instagram.slides.length;
  const sub = pickSize(day.cover.igSub ?? day.cover.sub, 400, 5, [28, 26, 24, 22]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${grain("grain", th)}</defs>
  <rect width="${W}" height="${H}" fill="${th.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grain)" opacity="${th.name === "parchment" || th.name === "sand" ? 0.1 : 0.12}"/>
  ${frame(W, H, th, 30)}
  ${wordmark(72, 100, th, 24)}
  ${text(day.cover.dateLabel.toUpperCase(), W - 72, 100, { size: 22, fill: th.muted, anchor: "end", weight: 600, spacing: 3 })}
  ${lines(head.lines, 72, 232, head.size, lh, { fill: th.fg, family: SERIF, weight: 400 })}
  <g>${renderArt(day.art, 750, 770, 520, th)}</g>
  ${chip(day.kindLabel.toUpperCase(), 72, 800 - (sub.lines.length - 3) * 18, th, 18)}
  ${lines(sub.lines, 72, 850 - (sub.lines.length - 3) * 18, sub.size, sub.size * 1.4, { fill: th.muted, weight: 500 })}
  ${text(`1 / ${slides}`, 72, 1020, { size: 22, fill: th.fg, weight: 700, spacing: 3 })}
  ${text("SWIPE", 150, 1020, { size: 22, fill: th.accent, weight: 700, spacing: 4 })}
  <line x1="236" y1="1013" x2="292" y2="1013" stroke="${th.accent}" stroke-width="3" stroke-linecap="round"/>
  <path d="M284,1005 L293,1013 L284,1021" fill="none" stroke="${th.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <title>${esc(day.pinterest.title)}</title>
</svg>`;
}
