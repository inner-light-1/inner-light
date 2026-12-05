// Generates the 30-day Inner Light social kit:
//   docs/social-kit-30d/captions.json, captions.md
//   docs/social-kit-30d/images/svg/*.svg            (source art, rendered by code)
//   docs/social-kit-30d/images/pinterest/*.png      (1000x1500)
//   docs/social-kit-30d/images/instagram/*.png      (1080x1080 carousel covers)
//
// Usage: node scripts/social-kit/build.mjs [--svg-only] [--day=7]
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, SITE } from "./lib/data.mjs";
import { buildDays } from "./content/days.mjs";
import { instagramSvg, pinterestSvg } from "./lib/templates.mjs";

const args = process.argv.slice(2);
const svgOnly = args.includes("--svg-only");
const onlyDay = Number((args.find((a) => a.startsWith("--day=")) ?? "").split("=")[1]) || null;

// Prefer private content package when INNER_LIGHT_CONTENT_PATH is set.
const contentRoot = process.env.INNER_LIGHT_CONTENT_PATH
  ? path.resolve(process.env.INNER_LIGHT_CONTENT_PATH)
  : ROOT;
const OUT = path.join(contentRoot, "docs", "social-kit-30d");
const DIRS = {
  svg: path.join(OUT, "images", "svg"),
  pin: path.join(OUT, "images", "pinterest"),
  ig: path.join(OUT, "images", "instagram"),
};

const pad = (d) => String(d).padStart(2, "0");

/* ------------------------------------------------ validation */
function validate(days) {
  const errors = [];
  if (days.length !== 30) errors.push(`Expected 30 days, got ${days.length}`);
  const forbiddenHex = /#(?:[0-9a-f]{3}){1,2}\b/gi;
  void forbiddenHex;
  days.forEach((d) => {
    const tag = `day ${d.day}`;
    if (d.pinterest.title.length > 100) errors.push(`${tag}: pin title ${d.pinterest.title.length} > 100`);
    if (d.pinterest.description.length > 500) errors.push(`${tag}: pin description ${d.pinterest.description.length} > 500`);
    if (d.instagram.captionFull.length > 2200) errors.push(`${tag}: IG caption too long`);
    const n = d.instagram.slides.length;
    if (n < 3 || n > 5) errors.push(`${tag}: ${n} slides (need 3-5)`);
    if (d.short.estSeconds < 15 || d.short.estSeconds > 30) errors.push(`${tag}: Shorts est ${d.short.estSeconds}s (${d.short.wordCount} words)`);
    if (!d.sources?.length) errors.push(`${tag}: no sources`);
    const blob = JSON.stringify(d);
    if (/undefined|NaN/.test(blob)) errors.push(`${tag}: undefined/NaN in copy`);
    // Only Aanukul Mishra / Inner Light may be named as people.
    const names = blob.match(/\b(?:by|from|with|thanks to|credit(?:ed)? to)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/g) ?? [];
    for (const m of names) if (!/Aanukul Mishra|Inner Light/.test(m)) errors.push(`${tag}: possible personal name "${m}"`);
  });
  const dates = new Set(days.map((d) => d.date));
  if (dates.size !== 30) errors.push("Dates are not unique");
  return errors;
}

/* ------------------------------------------------ markdown */
function toMarkdown(days, meta) {
  const out = [];
  out.push(`# Inner Light 30-day social kit\n`);
  out.push(`${meta.window}. Generated ${meta.generated} from the Inner Light sky engine data. Brand: Inner Light (${SITE}), by Aanukul Mishra.\n`);
  out.push(`Pinterest: US English pin title + description. Instagram: carousel caption + 3-5 slide outline. YouTube Shorts: 15-30s script. Times are US Eastern and Pacific, with UTC from the data files.\n`);
  out.push(`## Index\n`);
  out.push(`| Day | Date | Type | Topic |\n|---|---|---|---|`);
  for (const d of days) out.push(`| ${d.day} | ${d.date} | ${d.kindLabel} | ${d.cover.headline} |`);
  out.push("");
  for (const d of days) {
    out.push(`---\n\n## Day ${d.day} (${d.dateLong}): ${d.cover.headline}\n`);
    out.push(`**Type:** ${d.kindLabel}  \n**Sky fact source:** ${d.sources.join(" | ")}  \n**Link:** ${d.pinterest.link}\n`);
    out.push(`### Pinterest\n`);
    out.push(`- **Title** (${d.pinterest.title.length}/100): ${d.pinterest.title}`);
    out.push(`- **Description** (${d.pinterest.description.length}/500): ${d.pinterest.description}`);
    out.push(`- **Board:** ${d.pinterest.board}`);
    out.push(`- **Image:** \`images/pinterest/day-${pad(d.day)}.png\`\n`);
    out.push(`### Instagram carousel\n`);
    out.push(`**Cover image:** \`images/instagram/day-${pad(d.day)}.png\`\n`);
    out.push(`**Caption**\n`);
    out.push(d.instagram.caption.split("\n").map((l) => `> ${l}`).join("\n"));
    out.push(`>\n> ${d.instagram.hashtags.join(" ")}\n`);
    out.push(`**Slide outline**\n`);
    d.instagram.slides.forEach((s, i) => out.push(`${i + 1}. **${s.title}**: ${s.body}`));
    out.push("");
    out.push(`### YouTube Shorts (about ${d.short.estSeconds}s, ${d.short.wordCount} words)\n`);
    out.push(`**Title:** ${d.short.title}\n`);
    out.push(`| Time | Voiceover | On-screen text |\n|---|---|---|`);
    for (const v of d.short.voiceover) out.push(`| ${v.t} | ${v.line.replace(/\|/g, "/")} | ${v.screen.replace(/\|/g, "/")} |`);
    out.push("");
  }
  return out.join("\n");
}

/* ------------------------------------------------ main */
async function main() {
  const all = buildDays();
  const days = onlyDay ? all.filter((d) => d.day === onlyDay) : all;
  const errors = validate(all);
  if (errors.length) {
    console.error("Validation failed:\n- " + errors.join("\n- "));
    process.exit(1);
  }

  for (const dir of Object.values(DIRS)) mkdirSync(dir, { recursive: true });
  if (!onlyDay) {
    for (const dir of [DIRS.svg, DIRS.pin, DIRS.ig]) {
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
    }
  }

  const meta = {
    brand: "Inner Light",
    site: SITE,
    author: "Aanukul Mishra",
    window: `${all[0].date} to ${all[all.length - 1].date} (one full lunation, New Moon to New Moon)`,
    generated: new Date().toISOString().slice(0, 10),
    dataSources: ["data/sky-events.json", "data/sky/sky-events-2026-2028.json"],
    palette: { primary: "#7a2e0c", primaryContainer: "#994522", background: "#fdf8f5", onSurface: "#1c1b1a" },
  };

  if (!onlyDay) {
    const json = {
      meta,
      days: all.map((d) => ({
        day: d.day,
        date: d.date,
        kind: d.kind,
        topic: d.cover.headline,
        skyFactSources: d.sources,
        link: d.pinterest.link,
        pinterest: {
          title: d.pinterest.title,
          description: d.pinterest.description,
          board: d.pinterest.board,
          link: d.pinterest.link,
          image: `images/pinterest/day-${pad(d.day)}.png`,
        },
        instagram: {
          caption: d.instagram.caption,
          hashtags: d.instagram.hashtags,
          captionWithHashtags: d.instagram.captionFull,
          coverImage: `images/instagram/day-${pad(d.day)}.png`,
          slides: d.instagram.slides,
          link: d.instagram.link,
        },
        youtubeShorts: {
          title: d.short.title,
          description: d.short.description,
          estimatedSeconds: d.short.estSeconds,
          wordCount: d.short.wordCount,
          script: d.short.voiceover.map((v) => ({ time: v.t, voiceover: v.line, onScreenText: v.screen })),
          link: d.short.link,
        },
      })),
    };
    writeFileSync(path.join(OUT, "captions.json"), JSON.stringify(json, null, 2) + "\n");
    writeFileSync(path.join(OUT, "captions.md"), toMarkdown(all, meta) + "\n");
    console.log(`Wrote captions.json and captions.md (${all.length} days)`);
  }

  let sharp = null;
  if (!svgOnly) {
    try {
      sharp = (await import("sharp")).default;
    } catch (e) {
      console.warn("sharp not available, writing SVG only:", e.message);
    }
  }

  for (const d of days) {
    const id = `day-${pad(d.day)}`;
    const pin = pinterestSvg(d);
    const ig = instagramSvg(d);
    writeFileSync(path.join(DIRS.svg, `${id}-pinterest.svg`), pin);
    writeFileSync(path.join(DIRS.svg, `${id}-instagram.svg`), ig);
    if (sharp) {
      await sharp(Buffer.from(pin), { density: 72 }).resize(1000, 1500).png({ compressionLevel: 9 }).toFile(path.join(DIRS.pin, `${id}.png`));
      await sharp(Buffer.from(ig), { density: 72 }).resize(1080, 1080).png({ compressionLevel: 9 }).toFile(path.join(DIRS.ig, `${id}.png`));
    }
    process.stdout.write(`rendered ${id}\r`);
  }
  if (sharp && !onlyDay) {
    const sheet = async (dir, w, h, file) => {
      const cols = 6;
      const rows = Math.ceil(all.length / cols);
      const gap = 12;
      const parts = [];
      for (let i = 0; i < all.length; i++) {
        const buf = await sharp(path.join(dir, `day-${pad(all[i].day)}.png`)).resize(w, h).png().toBuffer();
        parts.push({ input: buf, left: gap + (i % cols) * (w + gap), top: gap + Math.floor(i / cols) * (h + gap) });
      }
      await sharp({ create: { width: gap + cols * (w + gap), height: gap + rows * (h + gap), channels: 3, background: "#ECDCD2" } })
        .composite(parts)
        .png()
        .toFile(path.join(OUT, "images", file));
    };
    await sheet(DIRS.pin, 250, 375, "contact-sheet-pinterest.png");
    await sheet(DIRS.ig, 300, 300, "contact-sheet-instagram.png");
  }
  console.log(`\nDone. ${days.length} day(s) -> ${path.relative(ROOT, OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
