// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useState } from "react";

type CopyEmbedButtonProps = {
  code: string;
  label?: string;
  className?: string;
};

export function CopyEmbedButton({
  code,
  label = "Copy embed code",
  className = "",
}: CopyEmbedButtonProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }, [code]);

  return (
    <button
      type="button"
      onClick={onCopy}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2 text-label-sm text-on-primary shadow-sm transition-colors hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        copied ? "bg-tertiary-container hover:bg-tertiary-container" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {copied ? "Copied to clipboard!" : label}
    </button>
  );
}
