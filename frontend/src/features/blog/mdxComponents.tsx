// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import type { ReactNode } from "react";

import { HOROSCOPE_SIGN_SLUGS } from "@/lib/horoscope/types";
import { titleCaseSign } from "@/lib/horoscope/houseMath";
import { SIGNS } from "@/shared/i18n/labels";
import { signKeyFromTropicalSlug } from "@/features/daily/signSlugs";

type BlogMdxComponents = NonNullable<MDXRemoteProps["components"]>;

function mergeClass(base: string, className?: string): string {
  return className ? `${base} ${className}` : base;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function textFromChildren(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(textFromChildren).join("");
  return "";
}

const ELEMENT_BY_SIGN: Record<string, "fire" | "earth" | "air" | "water"> = {
  aries: "fire",
  leo: "fire",
  sagittarius: "fire",
  taurus: "earth",
  virgo: "earth",
  capricorn: "earth",
  gemini: "air",
  libra: "air",
  aquarius: "air",
  cancer: "water",
  scorpio: "water",
  pisces: "water",
};

function signMeta(label: string): { glyph: string; element: "fire" | "earth" | "air" | "water" } | null {
  const lower = label.trim().toLowerCase();
  for (const slug of HOROSCOPE_SIGN_SLUGS) {
    if (lower === slug || lower === titleCaseSign(slug).toLowerCase()) {
      const key = signKeyFromTropicalSlug(slug);
      const glyph = key ? SIGNS[key].glyph : null;
      if (!glyph) return null;
      return { glyph, element: ELEMENT_BY_SIGN[slug] ?? "fire" };
    }
  }
  return null;
}

export const blogMdxComponents: BlogMdxComponents = {
  h1: ({ children, ...props }) => {
    const label = textFromChildren(children);
    const id = slugify(label);
    const meta = signMeta(label);
    if (meta) {
      return (
        <h2 id={id} className="sign-heading" data-element={meta.element} {...props}>
          <span className="sign-heading__glyph" aria-hidden>
            {meta.glyph}
          </span>
          <span>{children}</span>
        </h2>
      );
    }
    return (
      <h2 id={id} {...props}>
        {children}
      </h2>
    );
  },
  h2: ({ children, ...props }) => {
    const label = textFromChildren(children);
    const id = slugify(label);
    const meta = signMeta(label);
    if (meta) {
      return (
        <h2 id={id} className="sign-heading" data-element={meta.element} {...props}>
          <span className="sign-heading__glyph" aria-hidden>
            {meta.glyph}
          </span>
          <span>{children}</span>
        </h2>
      );
    }
    return (
      <h2 id={id} {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ ...props }) => <h3 {...props} />,
  p: ({ ...props }) => <p {...props} />,
  a: ({ href, className, ...props }) => {
    const resolved =
      href === "/astrology/calendar-2027" || href === "/astrology/calendar-2027/"
        ? "/astrology/2027-calendar"
        : href;
    if (resolved?.startsWith("/")) {
      return <Link href={resolved} className={className} {...props} />;
    }
    return <a href={resolved} className={className} rel="noopener noreferrer" {...props} />;
  },
  ul: ({ ...props }) => <ul {...props} />,
  ol: ({ ...props }) => <ol {...props} />,
  li: ({ ...props }) => <li {...props} />,
  strong: ({ ...props }) => <strong {...props} />,
  em: ({ ...props }) => <em {...props} />,
  blockquote: ({ className, ...props }) => (
    <blockquote
      className={mergeClass(
        "my-6 border-l-4 border-[var(--il-accent)] bg-[var(--il-tint)] py-3 pl-4 pr-3 text-[var(--il-ink)]",
        className,
      )}
      {...props}
    />
  ),
  hr: ({ className, ...props }) => (
    <hr className={mergeClass("my-10 border-[var(--il-line)]", className)} {...props} />
  ),
  table: ({ className, ...props }) => (
    <div className="table-wrap">
      <table className={className} {...props} />
    </div>
  ),
  thead: ({ ...props }) => <thead {...props} />,
  tbody: ({ ...props }) => <tbody {...props} />,
  tr: ({ ...props }) => <tr {...props} />,
  th: ({ ...props }) => <th {...props} />,
  td: ({ ...props }) => <td {...props} />,
};
