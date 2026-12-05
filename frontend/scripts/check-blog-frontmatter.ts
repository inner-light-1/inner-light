// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fails the build when an indexable blog post is missing `answer` or `updated`.
 * Reads MDX/MD directly so this script does not import server-only modules.
 */
import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { getContentRoot } from "../src/shared/lib/contentRoot";

const BLOG_DIR = path.join(getContentRoot(), "content", "blog");
const PLACEHOLDER_SLUGS = new Set(["example"]);

function hasField(data: Record<string, unknown>, key: string): boolean {
  const value = data[key];
  return typeof value === "string" && value.trim().length > 0;
}

if (!fs.existsSync(BLOG_DIR)) {
  console.log("Blog frontmatter: no content/blog directory.");
  process.exit(0);
}

const files = fs
  .readdirSync(BLOG_DIR)
  .filter((name) => name.endsWith(".mdx") || name.endsWith(".md"));
const failures: string[] = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data } = matter(raw);
  const slug = typeof data.slug === "string" ? data.slug.trim() : file.replace(/\.mdx?$/, "");
  if (PLACEHOLDER_SLUGS.has(slug)) continue;
  if (!hasField(data, "answer")) failures.push(`${file}: missing answer`);
  if (!hasField(data, "updated") && !hasField(data, "date")) {
    failures.push(`${file}: missing updated (or date fallback)`);
  }
  // Prefer explicit updated — warn via hard fail if neither usable
  if (!hasField(data, "updated")) {
    failures.push(`${file}: missing updated`);
  }
}

if (failures.length) {
  console.error(`Blog frontmatter incomplete:\n${failures.map((f) => `  - ${f}`).join("\n")}`);
  process.exit(1);
}

console.log("Blog frontmatter: answer and updated present on indexable posts.");
