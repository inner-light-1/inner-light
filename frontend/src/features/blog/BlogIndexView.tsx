// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { formatBlogDate } from "@/features/blog/formatDate";
import type { BlogPostMeta } from "@/features/blog/types";
import { PageAd } from "@/shared/components/PageAd";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { itemListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";

type BlogIndexViewProps = {
  posts: BlogPostMeta[];
};

export function BlogIndexView({ posts }: BlogIndexViewProps) {
  const jsonLd = jsonLdDocument([
    itemListJsonLd({
      name: "Inner Light blog",
      description: "Notes and articles from Inner Light.",
      url: pageUrl("/blog"),
      items: posts.map((post) => ({
        name: post.title,
        url: pageUrl(`/blog/${post.slug}`),
      })),
    }),
  ]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <JsonLd data={jsonLd} />
      <header className="max-w-3xl">
        <p className="font-mono text-label-sm uppercase tracking-wider text-secondary">Blog</p>
        <h1 className="mt-1 font-serif text-display-lg text-on-surface">Blog</h1>
        <p className="mt-4 text-body-md text-on-surface-variant">
          Dated notes, separate from the evergreen guides.
        </p>
      </header>
      <PageAd slot="upper" />
      {posts.length ? (
        <ul className="flex max-w-3xl flex-col gap-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="flex flex-col gap-2 border border-outline-variant bg-surface-container-lowest p-4 hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="font-mono text-label-sm tracking-wider text-secondary">
                  <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
                  {post.updated !== post.date ? (
                    <>
                      {" · Updated "}
                      <time dateTime={post.updated}>{formatBlogDate(post.updated)}</time>
                    </>
                  ) : null}
                  {` · ${post.readingMinutes} min`}
                </span>
                <span className="font-serif text-title-lg text-on-surface">{post.title}</span>
                <span className="text-body-sm text-on-surface-variant">{post.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="max-w-3xl text-body-md text-on-surface-variant">No posts yet.</p>
      )}
      <PageAd slot="middle" />
      <PageAd slot="lower" />
    </main>
  );
}
