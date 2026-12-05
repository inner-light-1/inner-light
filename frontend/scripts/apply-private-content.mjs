#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Overlay the private Inner Light content package onto this frontend before a
 * production build.
 *
 * Usage (from frontend/):
 *   INNER_LIGHT_CONTENT_PATH=/path/to/private-content node scripts/apply-private-content.mjs
 *   node scripts/apply-private-content.mjs /path/to/private-content
 *
 * Package layout (all folders optional):
 *   content/      -> frontend/content/      (blog, learn, trust markdown)
 *   data/         -> frontend/data/         (editorial JSON and markdown)
 *   public/       -> frontend/public/       (brand files, IndexNow key, places index)
 *   src-content/  -> frontend/               (TypeScript prose modules, e.g. src-content/src/...)
 *
 * Folders under content/ and data/ that exist in the package replace the sample
 * folders completely, so sample files never mix with production content.
 * public/ and src-content/ are copied file by file over the samples. The
 * `.sample-content` marker is removed so prebuild runs every content check.
 *
 * Pass --dry-run to print what would change without writing.
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const positional = args.filter((arg) => !arg.startsWith("--"));
const source = positional[0] ?? process.env.INNER_LIGHT_CONTENT_PATH?.trim();

if (!source) {
  console.error(
    "apply-private-content: pass the package path as an argument or set INNER_LIGHT_CONTENT_PATH.",
  );
  process.exit(1);
}

const packageRoot = path.resolve(source);
const frontendRoot = process.cwd();

if (!fs.existsSync(packageRoot)) {
  console.error(`apply-private-content: ${packageRoot} does not exist.`);
  process.exit(1);
}
if (packageRoot === frontendRoot) {
  console.error("apply-private-content: package path is the frontend itself; nothing to do.");
  process.exit(1);
}

let copied = 0;

function copyTree(from, to) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dest);
    } else if (entry.isFile()) {
      if (!dryRun) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(src, dest);
      }
      copied += 1;
    }
  }
}

function replaceDir(from, to) {
  console.log(`replace ${path.relative(frontendRoot, to) || "."} <- ${from}`);
  if (!dryRun) fs.rmSync(to, { recursive: true, force: true });
  copyTree(from, to);
}

for (const top of ["content", "data"]) {
  const from = path.join(packageRoot, top);
  if (!fs.existsSync(from)) continue;
  if (top === "content") {
    for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        replaceDir(path.join(from, entry.name), path.join(frontendRoot, "content", entry.name));
      }
    }
  } else {
    replaceDir(from, path.join(frontendRoot, "data"));
  }
}

for (const [top, target] of [
  ["public", path.join(frontendRoot, "public")],
  ["src-content", frontendRoot],
]) {
  const from = path.join(packageRoot, top);
  if (!fs.existsSync(from)) continue;
  console.log(`overlay ${path.relative(frontendRoot, target) || "."} <- ${from}`);
  copyTree(from, target);
}

if (fs.existsSync(path.join(packageRoot, "public"))) {
  for (const placeholder of ["public/INDEXNOW_KEY_PLACEHOLDER.txt", "public/brand"]) {
    const target = path.join(frontendRoot, placeholder);
    if (!fs.existsSync(target)) continue;
    console.log(`remove ${placeholder}`);
    if (!dryRun) fs.rmSync(target, { recursive: true, force: true });
  }
}

const marker = path.join(frontendRoot, ".sample-content");
if (fs.existsSync(marker)) {
  console.log("remove .sample-content");
  if (!dryRun) fs.rmSync(marker);
}

console.log(`${dryRun ? "[dry run] would copy" : "copied"} ${copied} files from ${packageRoot}`);
