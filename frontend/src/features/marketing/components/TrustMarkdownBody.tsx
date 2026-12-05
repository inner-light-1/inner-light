// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { MDXRemote } from "next-mdx-remote/rsc";

import { blogMdxComponents } from "@/features/blog/mdxComponents";

type TrustMarkdownBodyProps = {
  source: string;
};

export async function TrustMarkdownBody({ source }: TrustMarkdownBodyProps) {
  const body = await MDXRemote({
    source,
    components: blogMdxComponents,
  });
  return <article className="prose learn-md max-w-3xl">{body}</article>;
}
