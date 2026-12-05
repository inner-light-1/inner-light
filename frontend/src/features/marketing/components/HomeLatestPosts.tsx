// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

import { formatBlogDate } from "@/features/blog/formatDate";
import type { BlogPostMeta } from "@/features/blog/types";

type HomeLatestPostsProps = {
  posts: BlogPostMeta[];
};

export function HomeLatestPosts({ posts }: HomeLatestPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section aria-label="Latest from the blog" className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="section-rule" aria-hidden />
          <h2 className="font-headline-lg text-headline-lg text-ink-primary">From the journal</h2>
        </div>
        <Link
          href="/blog"
          prefetch
          className="flex items-center gap-1 font-body-sm text-body-sm font-medium text-primary hover:underline"
        >
          All posts →
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {posts.map((post) => {
          const showUpdated = post.updated !== post.date;
          return (
            <li key={post.slug}>
              <article className="il-card group flex h-full flex-col justify-between space-y-4 rounded-2xl p-6 shadow-card transition-all hover:shadow-card-hover">
                <div className="space-y-3">
                  <div className="flex items-center justify-end font-label-data text-[11px] text-ink-muted">
                    <span>{post.readingMinutes} MIN</span>
                  </div>
                  <div className="font-label-data text-[12px] text-ink-muted">
                    <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
                    {showUpdated ? (
                      <>
                        {" · Updated "}
                        <time dateTime={post.updated}>{formatBlogDate(post.updated)}</time>
                      </>
                    ) : null}
                  </div>
                  <h3 className="font-headline-md text-headline-md leading-snug text-ink-primary transition-colors group-hover:text-primary">
                    <Link href={`/blog/${post.slug}`} prefetch>
                      {post.title}
                    </Link>
                  </h3>
                  <p className="font-body-sm text-body-sm leading-relaxed text-ink-secondary">
                    {post.description}
                  </p>
                </div>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-1 font-body-sm text-[13px] font-medium text-primary">
                    Read article →
                  </span>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
