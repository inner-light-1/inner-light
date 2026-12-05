// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

import { ArticleLayout } from "@/features/content/components/ArticleLayout";
import { blogMdxComponents } from "@/features/blog/mdxComponents";
import { WesternSkyFrame } from "@/features/sky/components/WesternSkyFrame";
import { loadWesternSky } from "@/features/sky/lib/loadWesternSky";
import type { BlogPost } from "@/features/blog/types";
import { listBlogMeta } from "@/features/blog/posts";
import { BLOG_RELATED } from "@/features/learn/related";

type BlogPostViewProps = {
  post: BlogPost;
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractToc(content: string): { id: string; label: string }[] {
  const toc: { id: string; label: string }[] = [];
  for (const line of content.split("\n")) {
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const label = match[1].replace(/\*\*/g, "").trim();
    if (!label) continue;
    toc.push({ id: slugify(label), label });
  }
  return toc;
}

function isWesternBlog(slug: string): boolean {
  return (
    /mercury|retrograde|scorpio|horoscope/.test(slug) ||
    slug === "vedic-western-sun-sign-difference"
  );
}

function categoryForSlug(slug: string): string {
  if (/navratri|diwali|dhanteras|dussehra|festival/.test(slug)) return "Festivals";
  if (/mercury|retrograde|moon|horoscope|scorpio/.test(slug)) return "Sky";
  if (/life-path|numerology/.test(slug)) return "Numerology";
  return "Journal";
}

function stripDuplicateAnswerLead(content: string, answer: string): string {
  // Normalize newlines so CRLF files strip the same as LF.
  let next = content.replace(/\r\n/g, "\n").trimStart();
  const answerStart = answer.trim().slice(0, 80);
  // Hide a leading Quick answer / bold answer block that repeats frontmatter.
  if (
    answerStart &&
    (/^\*\*Quick answer:\*\*/i.test(next) || next.startsWith(answerStart))
  ) {
    next = next.replace(/^[\s\S]*?\n\n/, "") || next;
  }
  // Hide a stray Swiss Ephemeris lead line duplicated from the method section.
  next = next.replace(/^Times calculated with the Swiss Ephemeris\.\s*\n+/i, "");
  return next;
}

/** Wrap raw HTML tables so blog CSS (.table-wrap) applies. */
function wrapHtmlTables(source: string): string {
  return source
    .replace(/<table(\s[^>]*)?>/gi, '<div className="table-wrap"><table$1>')
    .replace(/<\/table>/gi, "</table></div>");
}

export async function BlogPostView({ post }: BlogPostViewProps) {
  const source = wrapHtmlTables(stripDuplicateAnswerLead(post.content, post.answer));
  const toc = extractToc(source);
  const body = await MDXRemote({
    source,
    components: blogMdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
      },
    },
  });

  const category = categoryForSlug(post.slug);
  const peers = listBlogMeta()
    .filter((item) => item.slug !== post.slug && categoryForSlug(item.slug) === category)
    .slice(0, 3)
    .map((item) => ({ href: `/blog/${item.slug}`, label: item.title }));

  const related = peers.length ? peers : BLOG_RELATED.slice(0, 3);
  const western = isWesternBlog(post.slug);
  // Static export: bake sky at build (API or noon-sky-cache). No unstable_noStore.
  const sky = western ? await loadWesternSky() : null;

  return (
    <ArticleLayout
      title={post.title}
      description={post.description}
      answer={post.answer}
      updated={post.updated}
      published={post.date}
      slug={post.slug}
      pathPrefix="/blog"
      inShort={post.inShort}
      faqs={post.faqs}
      related={related}
      toc={toc}
      category={category}
      readingMinutes={post.readingMinutes}
    >
      {sky?.status === "ready" ? (
        <WesternSkyFrame
          date={sky.date}
          sunTropical={sky.sunTropical}
          moonTropical={sky.moonTropical}
          positions={sky.positions}
          delhi={sky.delhi}
        />
      ) : null}
      {body}
    </ArticleLayout>
  );
}
