// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { site } from "@/shared/config/site";

export const META_DESCRIPTION_MAX = 160;
/** SERP title target for Inner Light (city / date / sign pages use absolute titles). */
export const META_TITLE_MAX = 60;

const TITLE_TEMPLATE_SUFFIX = ` · ${site.name}`;

function collapseWs(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Trim indexable meta descriptions to the usual SERP limit without changing URLs. */
export function clampMetaDescription(description: string): string {
  const text = collapseWs(description);
  if (text.length <= META_DESCRIPTION_MAX) return text;
  const slice = text.slice(0, META_DESCRIPTION_MAX - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 96 ? slice.slice(0, lastSpace) : slice.trimEnd();
  return `${cut}…`;
}

function isTemplatedStringTitle(title: NonNullable<Metadata["title"]>): title is string {
  return typeof title === "string";
}

function fitAbsoluteTitle(value: string): string {
  if (value.length <= META_TITLE_MAX) return value;
  const slice = value.slice(0, META_TITLE_MAX);
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 24 ? slice.slice(0, lastSpace) : slice).trimEnd();
}

/** Shrink titles so the document title stays within META_TITLE_MAX (60). */
export function clampMetaTitle(title: NonNullable<Metadata["title"]>): NonNullable<Metadata["title"]> {
  if (typeof title === "object" && title && "absolute" in title && typeof title.absolute === "string") {
    const absolute = fitAbsoluteTitle(title.absolute);
    return absolute === title.absolute ? title : { ...title, absolute };
  }
  if (!isTemplatedStringTitle(title)) return title;
  const maxBase = META_TITLE_MAX - TITLE_TEMPLATE_SUFFIX.length;
  if (title.length <= maxBase) return title;
  const slice = title.slice(0, maxBase);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 24 ? slice.slice(0, lastSpace) : slice.trimEnd();
  return cut;
}

export function metaTitleLengthOnPage(title: NonNullable<Metadata["title"]>): number {
  if (typeof title === "object" && "absolute" in title && typeof title.absolute === "string") {
    return title.absolute.length;
  }
  const base =
    typeof title === "string"
      ? title
      : typeof title === "object" && "default" in title && typeof title.default === "string"
        ? title.default
        : site.name;
  return base.length + TITLE_TEMPLATE_SUFFIX.length;
}