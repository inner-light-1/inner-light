// Code-drawn sky diagrams. Every function returns an SVG fragment centered on (cx, cy)
// that fits inside an S x S square. All geometry is computed; nothing is a stock image.
import { SANS, SERIF, text, n, polar, sector, ABBR, SIGNS, signIndex, houseOf } from "./svg.mjs";

let uid = 0;
const nextId = (p) => `${p}${++uid}`;

/* ------------------------------------------------------------------ moon disc */
function moonDisc(phase, cx, cy, r, th) {
  const ph = phase.toLowerCase();
  let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${th.dark}"/>`;
  if (ph.includes("full")) {
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${th.lit}"/>`;
  } else if (ph.includes("first")) {
    s += `<path d="M${n(cx)},${n(cy - r)} A${n(r)},${n(r)} 0 0 1 ${n(cx)},${n(cy + r)} Z" fill="${th.lit}"/>`;
  } else if (ph.includes("last")) {
    s += `<path d="M${n(cx)},${n(cy - r)} A${n(r)},${n(r)} 0 0 0 ${n(cx)},${n(cy + r)} Z" fill="${th.lit}"/>`;
  }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${th.accent}" stroke-width="${n(Math.max(2, r * 0.03))}"/>`;
  return s;
}

/* ------------------------------------------------------------------ zodiac ring */
export function zodiac(spec, cx, cy, S, th, centerSvg = "") {
  const { highlight = [], dots = [], path = [], line = null } = spec;
  const R2 = S / 2;
  const R1 = R2 * 0.7;
  let s = "";
  const hi = new Set(highlight.map((x) => signIndex(x)));
  for (let i = 0; i < 12; i++) {
    const a0 = -90 + i * 30 + 0.8;
    const a1 = -90 + (i + 1) * 30 - 0.8;
    const on = hi.has(i);
    s += `<path d="${sector(cx, cy, R1, R2, a0, a1)}" fill="${on ? th.accent : th.panel}" stroke="${on ? th.accent : th.line}" stroke-width="2"/>`;
    const [tx, ty] = polar(cx, cy, (R1 + R2) / 2, a0 + 15.8);
    s += text(ABBR[i], tx, ty + S * 0.014, {
      size: S * 0.036,
      fill: on ? th.onAccent : th.muted,
      anchor: "middle",
      weight: on ? 700 : 600,
      spacing: 1.5,
    });
  }
  if (path.length > 1) {
    const idx = path.map((p) => signIndex(p));
    const rr = R1 * 0.86;
    const a0 = -90 + idx[0] * 30 + 15;
    const a1 = -90 + idx[idx.length - 1] * 30 + 15;
    const [x1, y1] = polar(cx, cy, rr, a0);
    const [x2, y2] = polar(cx, cy, rr, a1);
    s += `<path d="M${n(x1)},${n(y1)} A${n(rr)},${n(rr)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${n(x2)},${n(y2)}" fill="none" stroke="${th.accent2}" stroke-width="${n(S * 0.008)}" stroke-dasharray="${n(S * 0.016)} ${n(S * 0.016)}" stroke-linecap="round"/>`;
    for (const i of idx) {
      const [px, py] = polar(cx, cy, rr, -90 + i * 30 + 15);
      s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(S * 0.018)}" fill="${th.accent2}"/>`;
    }
  }
  if (line) {
    const [x1, y1] = polar(cx, cy, R1 * 0.9, -90 + signIndex(line[0]) * 30 + 15);
    const [x2, y2] = polar(cx, cy, R1 * 0.9, -90 + signIndex(line[1]) * 30 + 15);
    s += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${th.accent2}" stroke-width="${n(S * 0.007)}" stroke-dasharray="${n(S * 0.014)} ${n(S * 0.014)}"/>`;
    for (const [p, i] of [[x1, y1], [x2, y2]].map((pt, k) => [pt, k])) {
      s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(S * 0.026)}" fill="${th.accent2}"/>`;
      s += text(dots[i] ?? "", p[0], p[1] + S * 0.062, { size: S * 0.034, fill: th.fg, anchor: "middle", weight: 600 });
    }
  }
  s += centerSvg;
  return s;
}

export function moonArt(spec, cx, cy, S, th) {
  const disc = moonDisc(spec.phase, cx, cy, S * 0.27, th);
  const label = text(spec.sign.toUpperCase(), cx, cy + S * 0.27 + S * 0.052, {
    size: S * 0.034,
    fill: th.muted,
    anchor: "middle",
    weight: 600,
    spacing: 3,
  });
  return zodiac({ highlight: [spec.sign] }, cx, cy, S, th, disc + label);
}

/* ------------------------------------------------------------------ four phases */
export function phasesArt(spec, cx, cy, S, th) {
  const items = spec.items; // [{phase, date, sign}]
  const r = S * 0.1;
  const gap = S / items.length;
  let s = `<line x1="${n(cx - S / 2 + gap / 2)}" y1="${n(cy)}" x2="${n(cx + S / 2 - gap / 2)}" y2="${n(cy)}" stroke="${th.line}" stroke-width="2" stroke-dasharray="6 10"/>`;
  items.forEach((it, i) => {
    const x = cx - S / 2 + gap / 2 + i * gap;
    s += moonDisc(it.phase, x, cy, r, th);
    s += text(it.date, x, cy + r + S * 0.075, { size: S * 0.046, fill: th.fg, anchor: "middle", weight: 700 });
    s += text(it.label.toUpperCase(), x, cy - r - S * 0.05, { size: S * 0.026, fill: th.muted, anchor: "middle", weight: 600, spacing: 1.5 });
    s += text(it.sign, x, cy + r + S * 0.125, { size: S * 0.034, fill: th.muted, anchor: "middle" });
  });
  return s;
}

/* ------------------------------------------------------------------ retrograde station curve */
export function stationArt(spec, cx, cy, S, th) {
  const retro = spec.dir === "retrograde";
  const x0 = cx - S / 2;
  const baseY = cy + S * 0.32;
  const H = S * 0.62;
  const L = (t) => t + 0.28 * Math.sin(2 * Math.PI * t);
  const pt = (t) => [x0 + S * t, baseY - L(t) * H];
  const t1 = Math.acos(-1 / (2 * Math.PI * 0.28)) / (2 * Math.PI); // retrograde station (peak)
  const t2 = 1 - t1; // direct station (trough)
  const pts = (a, b, steps = 80) => {
    const out = [];
    for (let i = 0; i <= steps; i++) out.push(pt(a + ((b - a) * i) / steps));
    return out.map(([x, y], i) => `${i ? "L" : "M"}${n(x)},${n(y)}`).join(" ");
  };
  let s = "";
  for (const g of [0.2, 0.5, 0.8]) {
    const y = baseY - g * H;
    s += `<line x1="${n(x0)}" y1="${n(y)}" x2="${n(x0 + S)}" y2="${n(y)}" stroke="${th.line}" stroke-width="1.5" stroke-dasharray="3 9" opacity="0.8"/>`;
  }
  s += `<line x1="${n(x0)}" y1="${n(baseY + S * 0.05)}" x2="${n(x0 + S)}" y2="${n(baseY + S * 0.05)}" stroke="${th.fg}" stroke-width="2" opacity="0.5"/>`;
  s += text("TIME", x0 + S, baseY + S * 0.115, { size: S * 0.03, fill: th.muted, anchor: "end", weight: 600, spacing: 3 });
  s += text("ZODIAC DEGREE", x0, baseY + S * 0.115, { size: S * 0.03, fill: th.muted, anchor: "start", weight: 600, spacing: 3 });
  s += `<path d="${pts(0, 1)}" fill="none" stroke="${th.fg}" stroke-width="${n(S * 0.009)}" stroke-linecap="round" opacity="0.55"/>`;
  s += `<path d="${pts(t1, t2)}" fill="none" stroke="${th.accent}" stroke-width="${n(S * 0.026)}" stroke-linecap="round"/>`;
  const [px, py] = retro ? pt(t1) : pt(t2);
  const [ox, oy] = retro ? pt(t2) : pt(t1);
  s += `<circle cx="${n(ox)}" cy="${n(oy)}" r="${n(S * 0.017)}" fill="none" stroke="${th.fg}" stroke-width="3" opacity="0.6"/>`;
  s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(S * 0.075)}" fill="${th.accent}" opacity="0.16"/>`;
  s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(S * 0.048)}" fill="${th.accent}" opacity="0.3"/>`;
  s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(S * 0.026)}" fill="${th.accent}"/>`;
  // position pill
  const label = spec.pos;
  const pw = label.length * S * 0.034 + S * 0.09;
  const ph = S * 0.085;
  const py2 = retro ? py - S * 0.17 : py + S * 0.11;
  const pillX = Math.min(Math.max(px, x0 + pw / 2), x0 + S - pw / 2);
  s += `<rect x="${n(pillX - pw / 2)}" y="${n(py2 - ph / 2)}" width="${n(pw)}" height="${n(ph)}" rx="${n(ph / 2)}" fill="${th.accent}"/>`;
  s += text(label, pillX, py2 + S * 0.014, { size: S * 0.04, fill: th.onAccent, anchor: "middle", weight: 700, family: SANS });
  s += text(retro ? "RETROGRADE STATION" : "DIRECT STATION", x0, cy - S * 0.44, { size: S * 0.034, fill: th.muted, weight: 700, spacing: 3 });
  return s;
}

/* ------------------------------------------------------------------ eclipse */
export function eclipseArt(spec, cx, cy, S, th) {
  const R = S * 0.26;
  let s = "";
  if (spec.kind === "annular" || spec.kind === "total") {
    const rays = 60;
    for (let i = 0; i < rays; i++) {
      const a = (360 / rays) * i;
      const long = i % 3 === 0;
      const [x1, y1] = polar(cx, cy, R * 1.12, a);
      const [x2, y2] = polar(cx, cy, R * (long ? 1.62 : 1.38), a);
      s += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${th.accent2}" stroke-width="${long ? 4 : 2.5}" stroke-linecap="round" opacity="${long ? 0.9 : 0.6}"/>`;
    }
  }
  if (spec.kind === "total") {
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 1.06)}" fill="none" stroke="${th.accent}" stroke-width="${n(R * 0.07)}"/>`;
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="${th.name === "ink" ? "#0e0d0c" : th.dark === th.bg ? th.fg : "#1c1b1a"}"/>`;
    const [bx, by] = polar(cx, cy, R * 1.05, -35);
    s += `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(R * 0.09)}" fill="${th.lit}"/>`;
  } else if (spec.kind === "annular") {
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="${th.accent}"/>`;
    s += `<circle cx="${n(cx + R * 0.05)}" cy="${n(cy - R * 0.03)}" r="${n(R * 0.86)}" fill="${th.name === "ink" ? "#0e0d0c" : "#1c1b1a"}"/>`;
  } else {
    const id = nextId("clip");
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 1.95)}" fill="${th.accent}" opacity="0.1"/>`;
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 1.55)}" fill="${th.accent}" opacity="0.14"/>`;
    s += `<clipPath id="${id}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}"/></clipPath>`;
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="${th.lit}"/>`;
    s += `<circle cx="${n(cx + R * 0.7)}" cy="${n(cy + R * 0.25)}" r="${n(R * 1.1)}" fill="#1c1b1a" opacity="0.38" clip-path="url(#${id})"/>`;
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="none" stroke="${th.accent}" stroke-width="3"/>`;
  }
  return s;
}

/* ------------------------------------------------------------------ solstice arcs */
export function seasonArt(spec, cx, cy, S, th) {
  const hy = cy + S * 0.22;
  const arcs = [
    { key: "jun", span: 0.47, h: 0.42, label: "JUNE" },
    { key: "eq", span: 0.4, h: 0.29, label: "MAR / SEP" },
    { key: "dec", span: 0.29, h: 0.13, label: "DECEMBER" },
  ];
  let s = `<line x1="${n(cx - S / 2)}" y1="${n(hy)}" x2="${n(cx + S / 2)}" y2="${n(hy)}" stroke="${th.fg}" stroke-width="2.5" opacity="0.7"/>`;
  for (const a of arcs) {
    const x1 = cx - S * a.span;
    const x2 = cx + S * a.span;
    const peak = hy - S * a.h;
    const on = a.key === "dec";
    s += `<path d="M${n(x1)},${n(hy)} Q${n(cx)},${n(hy - 2 * S * a.h)} ${n(x2)},${n(hy)}" fill="none" stroke="${on ? th.accent : th.line}" stroke-width="${on ? n(S * 0.016) : 3}" ${on ? "" : 'stroke-dasharray="4 10"'} stroke-linecap="round"/>`;
    s += text(a.label, cx, peak - S * 0.03, { size: S * 0.03, fill: on ? th.accent : th.muted, anchor: "middle", weight: 700, spacing: 3 });
    if (on) {
      const sunY = peak;
      for (let i = 0; i < 16; i++) {
        const [x1r, y1r] = polar(cx, sunY, S * 0.062, i * 22.5);
        const [x2r, y2r] = polar(cx, sunY, S * (i % 2 ? 0.085 : 0.1), i * 22.5);
        s += `<line x1="${n(x1r)}" y1="${n(y1r)}" x2="${n(x2r)}" y2="${n(y2r)}" stroke="${th.accent2}" stroke-width="4" stroke-linecap="round"/>`;
      }
      s += `<circle cx="${n(cx)}" cy="${n(sunY)}" r="${n(S * 0.05)}" fill="${th.accent}"/>`;
    }
  }
  s += text("NORTHERN HEMISPHERE · NOON SUN PATH", cx, hy + S * 0.09, { size: S * 0.028, fill: th.muted, anchor: "middle", weight: 600, spacing: 2 });
  return s;
}

/* ------------------------------------------------------------------ tropical vs sidereal */
export function dualRingArt(spec, cx, cy, S, th) {
  const R = S / 2;
  const rings = [
    { r1: R * 0.74, r2: R, off: 0, label: "TROPICAL" },
    { r1: R * 0.44, r2: R * 0.7, off: 24, label: "SIDEREAL" },
  ];
  let s = "";
  for (const ring of rings) {
    for (let i = 0; i < 12; i++) {
      const a0 = -90 + i * 30 + ring.off + 0.8;
      const a1 = a0 + 30 - 1.6;
      const on = SIGNS[i] === "Capricorn";
      s += `<path d="${sector(cx, cy, ring.r1, ring.r2, a0, a1)}" fill="${on ? th.accent : th.panel}" stroke="${on ? th.accent : th.line}" stroke-width="2"/>`;
      const [tx, ty] = polar(cx, cy, (ring.r1 + ring.r2) / 2, a0 + 14.2);
      s += text(ABBR[i], tx, ty + S * 0.012, { size: ring.off ? S * 0.03 : S * 0.034, fill: on ? th.onAccent : th.muted, anchor: "middle", weight: on ? 700 : 600, spacing: 1 });
    }
  }
  s += text("TROPICAL", cx, cy - S * 0.07, { size: S * 0.03, fill: th.fg, anchor: "middle", weight: 700, spacing: 3 });
  s += text("offset ~24°", cx, cy + S * 0.012, { size: S * 0.038, fill: th.accent, anchor: "middle", weight: 700, family: SERIF, italic: true });
  s += text("inner ring", cx, cy + S * 0.075, { size: S * 0.026, fill: th.muted, anchor: "middle", weight: 600, spacing: 2 });
  return s;
}

/* ------------------------------------------------------------------ house wheel */
export function wheelArt(spec, cx, cy, S, th) {
  const { rising, target, targetLabel } = spec;
  const R = S * 0.39;
  const house = houseOf(rising, target);
  let s = "";
  for (let i = 1; i <= 12; i++) {
    const c = 180 - (i - 0.5) * 30;
    const a0 = c - 15 + 0.7;
    const a1 = c + 15 - 0.7;
    const on = i === house;
    const sign = (signIndex(rising) + i - 1) % 12;
    s += `<path d="${sector(cx, cy, R * 0.74, R, a0, a1)}" fill="${on ? th.accent : th.panel}" stroke="${on ? th.accent : th.line}" stroke-width="2"/>`;
    s += `<path d="${sector(cx, cy, R * 0.3, R * 0.7, a0, a1)}" fill="${on ? th.soft : "none"}" stroke="${th.line}" stroke-width="2"/>`;
    const [sx, sy] = polar(cx, cy, R * 0.87, c);
    s += text(ABBR[sign], sx, sy + S * 0.012, { size: S * 0.033, fill: on ? th.onAccent : th.muted, anchor: "middle", weight: 700, spacing: 1 });
    const [hx, hy] = polar(cx, cy, R * 0.5, c);
    s += text(String(i), hx, hy + S * 0.016, { size: S * 0.05, fill: on ? th.accent : th.fg, anchor: "middle", weight: on ? 700 : 400, family: SERIF });
  }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 0.3)}" fill="${th.bg}" stroke="${th.line}" stroke-width="2"/>`;
  s += text("HOUSES", cx, cy + S * 0.012, { size: S * 0.026, fill: th.muted, anchor: "middle", weight: 700, spacing: 2 });
  s += `<line x1="${n(cx - R * 1.12)}" y1="${n(cy)}" x2="${n(cx - R * 0.3)}" y2="${n(cy)}" stroke="${th.accent2}" stroke-width="5"/>`;
  s += text("ASC", cx - R * 1.12, cy - S * 0.03, { size: S * 0.034, fill: th.accent2, weight: 800, spacing: 3 });
  const [lx, ly] = polar(cx, cy, R * 1.16, 180 - (house - 0.5) * 30);
  void lx;
  void ly;
  s += text(`Example: ${rising} rising, ${targetLabel} = house ${house}`, cx, cy + R * 1.2, { size: S * 0.04, fill: th.fg, anchor: "middle", weight: 700, family: SANS });
  return s;
}

/* ------------------------------------------------------------------ month calendar */
export function calendarArt(spec, cx, cy, S, th) {
  const { year, month, marks, title } = spec; // month 1-12
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const W = S * 0.92;
  const cell = W / 7;
  const x0 = cx - W / 2;
  const rows = Math.ceil((first + days) / 7);
  const top = cy - (rows * cell) / 2 + cell * 0.2;
  let s = `<rect x="${n(x0 - cell * 0.25)}" y="${n(top - cell * 1.65)}" width="${n(W + cell * 0.5)}" height="${n(rows * cell + cell * 2.1)}" rx="${n(cell * 0.3)}" fill="${th.panel}" stroke="${th.line}" stroke-width="2"/>`;
  s += text(title, cx, top - cell * 0.95, { size: cell * 0.5, fill: th.fg, anchor: "middle", weight: 400, family: SERIF });
  "SMTWTFS".split("").forEach((d, i) => {
    s += text(d, x0 + cell * (i + 0.5), top - cell * 0.18, { size: cell * 0.28, fill: th.muted, anchor: "middle", weight: 700, spacing: 2 });
  });
  for (let d = 1; d <= days; d++) {
    const idx = first + d - 1;
    const col = idx % 7;
    const row = Math.floor(idx / 7);
    const x = x0 + cell * (col + 0.5);
    const y = top + cell * (row + 0.5);
    const on = marks.includes(d);
    if (on) s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(cell * 0.4)}" fill="${th.accent}"/>`;
    s += text(String(d), x, y + cell * 0.11, { size: cell * 0.3, fill: on ? th.onAccent : th.fg, anchor: "middle", weight: on ? 800 : 400, opacity: on ? 1 : 0.8 });
  }
  return s;
}

/* ------------------------------------------------------------------ countdown ring */
export function countdownArt(spec, cx, cy, S, th) {
  const { days, total, unit = "DAYS", label } = spec;
  const R = S * 0.46;
  let s = "";
  for (let i = 0; i < total; i++) {
    const a = -90 + (360 / total) * i;
    const lit = i < days;
    const [x1, y1] = polar(cx, cy, R * 0.86, a);
    const [x2, y2] = polar(cx, cy, R, a);
    s += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${lit ? th.accent : th.line}" stroke-width="${lit ? 9 : 5}" stroke-linecap="round"/>`;
  }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * 0.74)}" fill="${th.panel}" stroke="${th.line}" stroke-width="2"/>`;
  s += text(String(days), cx, cy + S * 0.1, { size: S * 0.34, fill: th.accent, anchor: "middle", weight: 400, family: SERIF });
  s += text(unit, cx, cy + S * 0.19, { size: S * 0.04, fill: th.fg, anchor: "middle", weight: 700, spacing: 6 });
  s += text(label, cx, cy - S * 0.19, { size: S * 0.034, fill: th.muted, anchor: "middle", weight: 600, spacing: 1 });
  return s;
}

/* ------------------------------------------------------------------ vertical timeline */
export function timelineArt(spec, cx, cy, S, th) {
  const items = spec.items; // {when, label, sub, between?}
  const x = cx - S * 0.38;
  const top = cy - S * 0.42;
  const step = (S * 0.84) / Math.max(items.length - 1, 1);
  let s = `<line x1="${n(x)}" y1="${n(top)}" x2="${n(x)}" y2="${n(top + step * (items.length - 1))}" stroke="${th.accent}" stroke-width="5" stroke-linecap="round"/>`;
  items.forEach((it, i) => {
    const y = top + step * i;
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(S * 0.032)}" fill="${th.bg}" stroke="${th.accent}" stroke-width="6"/>`;
    s += text(it.when.toUpperCase(), x + S * 0.09, y - S * 0.012, { size: S * 0.034, fill: th.accent, weight: 800, spacing: 3 });
    s += text(it.label, x + S * 0.09, y + S * 0.052, { size: S * 0.062, fill: th.fg, weight: 400, family: SERIF });
    if (it.sub) s += text(it.sub, x + S * 0.09, y + S * 0.1, { size: S * 0.036, fill: th.muted, weight: 500 });
    if (it.between && i < items.length - 1) {
      s += text(it.between, x - S * 0.06, top + step * i + step / 2 + S * 0.012, { size: S * 0.032, fill: th.accent2, anchor: "end", weight: 700, italic: true, family: SERIF });
    }
  });
  return s;
}

/* ------------------------------------------------------------------ date bars */
export function barsArt(spec, cx, cy, S, th) {
  const { from, to, rows, today, ticks } = spec; // dates 'YYYY-MM-DD'
  const t0 = Date.parse(from + "T00:00:00Z");
  const t1 = Date.parse(to + "T00:00:00Z");
  const x0 = cx - S / 2;
  const X = (d) => x0 + (S * (Math.min(Math.max(Date.parse(d + "T00:00:00Z"), t0), t1) - t0)) / (t1 - t0);
  const rowH = S * 0.25;
  const barH = S * 0.075;
  const top = cy - ((rows.length - 1) * rowH) / 2;
  const bottom = top + rowH * (rows.length - 1) + barH + S * 0.1;
  let s = "";
  const tickSet = ticks ?? [];
  for (const tk of tickSet) {
    const x = X(tk.date);
    s += `<line x1="${n(x)}" y1="${n(top - rowH * 0.7)}" x2="${n(x)}" y2="${n(bottom)}" stroke="${th.line}" stroke-width="2" stroke-dasharray="3 8"/>`;
    s += text(tk.label, x + 4, top - rowH * 0.78, { size: S * 0.03, fill: th.muted, anchor: "start", weight: 700, spacing: 2 });
  }
  if (today) {
    const x = X(today);
    s += `<line x1="${n(x)}" y1="${n(top - rowH * 0.62)}" x2="${n(x)}" y2="${n(bottom)}" stroke="${th.fg}" stroke-width="3"/>`;
    s += text("TODAY", x, bottom + S * 0.05, { size: S * 0.028, fill: th.fg, anchor: "middle", weight: 800, spacing: 3 });
  }
  rows.forEach((row, i) => {
    const y = top + rowH * i;
    s += text(row.label, x0, y - S * 0.035, { size: S * 0.04, fill: th.fg, weight: 600, halo: th.bg });
    s += `<rect x="${n(x0)}" y="${n(y)}" width="${n(S)}" height="${n(barH)}" rx="${n(barH / 2)}" fill="${th.panel}" stroke="${th.line}" stroke-width="1.5"/>`;
    for (const r of row.ranges) {
      const xa = X(r.from);
      const xb = X(r.to);
      s += `<rect x="${n(xa)}" y="${n(y)}" width="${n(Math.max(xb - xa, 6))}" height="${n(barH)}" rx="${n(barH / 2)}" fill="${row.color === "soft" ? th.accent2 : th.accent}"/>`;
      if (r.note) s += text(r.note, (xa + xb) / 2, y + barH + S * 0.055, { size: S * 0.034, fill: th.muted, anchor: "middle", weight: 600, halo: th.bg });
    }
  });
  return s;
}

/* ------------------------------------------------------------------ year markers (eclipses) */
export function markersArt(spec, cx, cy, S, th) {
  const { year, items } = spec; // {date:'YYYY-MM-DD', solar:boolean, label, sub}
  const x0 = cx - S / 2;
  const y = cy;
  const t0 = Date.UTC(year, 0, 1);
  const t1 = Date.UTC(year + 1, 0, 1);
  const X = (d) => x0 + (S * (Date.parse(d + "T00:00:00Z") - t0)) / (t1 - t0);
  // Year strip on top, then a labelled list so nothing overlaps.
  const stripY = cy - S * 0.36;
  let s = `<line x1="${n(x0)}" y1="${n(stripY)}" x2="${n(x0 + S)}" y2="${n(stripY)}" stroke="${th.fg}" stroke-width="3" opacity="0.7"/>`;
  const MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  for (let m = 0; m < 12; m++) {
    const xm = x0 + (S * (Date.UTC(year, m, 1) - t0)) / (t1 - t0);
    s += `<line x1="${n(xm)}" y1="${n(stripY - 8)}" x2="${n(xm)}" y2="${n(stripY + 8)}" stroke="${th.fg}" stroke-width="2" opacity="0.6"/>`;
    s += text(MON[m], xm + S / 24, stripY + S * 0.055, { size: S * 0.03, fill: th.muted, anchor: "middle", weight: 600 });
  }
  const r = S * 0.026;
  const dot = (x, yy, solar) =>
    solar
      ? `<circle cx="${n(x)}" cy="${n(yy)}" r="${n(r)}" fill="${th.accent}"/>`
      : `<circle cx="${n(x)}" cy="${n(yy)}" r="${n(r)}" fill="${th.bg}" stroke="${th.accent}" stroke-width="4"/>`;
  const rowH = S * 0.13;
  const listTop = stripY + S * 0.2;
  items.forEach((it, i) => {
    const x = X(it.date);
    s += `<line x1="${n(x)}" y1="${n(stripY)}" x2="${n(x)}" y2="${n(stripY - S * 0.07)}" stroke="${th.accent2}" stroke-width="2.5"/>`;
    s += dot(x, stripY, it.solar);
    const yy = listTop + rowH * i;
    s += `<line x1="${n(x0)}" y1="${n(yy - rowH * 0.5)}" x2="${n(x0 + S)}" y2="${n(yy - rowH * 0.5)}" stroke="${th.line}" stroke-width="1.5"/>`;
    s += dot(x0 + S * 0.04, yy, it.solar);
    s += text(it.label, x0 + S * 0.12, yy + S * 0.016, { size: S * 0.055, fill: th.fg, weight: 700 });
    s += text(it.sub, x0 + S * 0.42, yy + S * 0.014, { size: S * 0.042, fill: th.muted, weight: 500 });
    s += text(it.solar ? "SOLAR" : "LUNAR", x0 + S, yy + S * 0.014, { size: S * 0.03, fill: th.accent, anchor: "end", weight: 800, spacing: 3 });
  });
  return s;
}

/* ------------------------------------------------------------------ crescent */
export function crescentArt(spec, cx, cy, S, th) {
  const id = nextId("mask");
  const R = S * 0.3;
  let s = `<mask id="${id}"><rect x="${n(cx - S / 2)}" y="${n(cy - S / 2)}" width="${n(S)}" height="${n(S)}" fill="#fff"/><circle cx="${n(cx + R * 0.42)}" cy="${n(cy - R * 0.08)}" r="${n(R * 0.92)}" fill="#000"/></mask>`;
  for (const k of [1.45, 1.2]) {
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R * k)}" fill="none" stroke="${th.line}" stroke-width="2" stroke-dasharray="3 12"/>`;
  }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" fill="${th.lit}" mask="url(#${id})"/>`;
  // deterministic star dust
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * 360;
    const rr = R * (1.3 + rnd() * 0.5);
    const [x, y] = polar(cx, cy, rr, a);
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + rnd() * 4)}" fill="${th.accent2}" opacity="${n(0.4 + rnd() * 0.5)}"/>`;
  }
  return s;
}

export function renderArt(spec, cx, cy, S, th) {
  switch (spec.type) {
    case "moon": return moonArt(spec, cx, cy, S, th);
    case "phases": return phasesArt(spec, cx, cy, S, th);
    case "station": return stationArt(spec, cx, cy, S, th);
    case "eclipse": return eclipseArt(spec, cx, cy, S, th);
    case "season": return seasonArt(spec, cx, cy, S, th);
    case "dual": return dualRingArt(spec, cx, cy, S, th);
    case "wheel": return wheelArt(spec, cx, cy, S, th);
    case "calendar": return calendarArt(spec, cx, cy, S, th);
    case "countdown": return countdownArt(spec, cx, cy, S, th);
    case "timeline": return timelineArt(spec, cx, cy, S, th);
    case "bars": return barsArt(spec, cx, cy, S, th);
    case "markers": return markersArt(spec, cx, cy, S, th);
    case "crescent": return crescentArt(spec, cx, cy, S, th);
    case "zodiac": return zodiac(spec, cx, cy, S, th, spec.center ?? "");
    default: throw new Error(`Unknown art type: ${spec.type}`);
  }
}
