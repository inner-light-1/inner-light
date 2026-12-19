// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPostView } from "@/features/blog/BlogPostView";
import { getBlogPost, isPlaceholderBlogPost, listBlogMeta } from "@/features/blog/posts";
import { JsonLd } from "@/lib/seo/JsonLdTag";
import { articleJsonLd, breadcrumbListJsonLd, jsonLdDocument, pageUrl } from "@/lib/seo/jsonld";
import { fitTitle } from "@/lib/seo/fitTitle";
import { pageMetadata } from "@/lib/seo/pageMetadata";

type BlogSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  // Re-read content/blog/*.mdx on each build so new posts are routed.
  return listBlogMeta().map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params: paramsPromise }: BlogSlugPageProps): Promise<Metadata> {
  const params = await paramsPromise;
  const post = getBlogPost(params.slug);
  if (!post) return {};
  return pageMetadata({
    title: { absolute: fitTitle(post.title) },
    description: post.description,
    canonical: `/blog/${post.slug}`,
    ogType: "article",
    noindex: isPlaceholderBlogPost(post.slug) ? true : undefined,
    includePortraitOg: true,
  });
}

export default async function BlogSlugPage({ params: paramsPromise }: BlogSlugPageProps) {
  const params = await paramsPromise;
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  const path = `/blog/${post.slug}`;
  const jsonLd = jsonLdDocument([
    breadcrumbListJsonLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: post.title, path },
    ]),
    articleJsonLd({
      headline: post.title,
      description: post.description,
      url: pageUrl(path),
      datePublished: post.date,
      dateModified: post.updated,
      type: "BlogPosting",
    }),
  ]);

  return (
    <>
      <JsonLd data={jsonLd} />
      <BlogPostView post={post} />
    </>
  );
}
