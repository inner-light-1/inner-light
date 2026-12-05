// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";

import { BrandLoader } from "@/shared/components/BrandLoader";

type PendingNavLinkProps = Omit<ComponentProps<typeof Link>, "prefetch"> & {
  children: ReactNode;
  showInlineLoader?: boolean;
};

/**
 * next/link with prefetch on, plus pending feedback until the pathname matches.
 * Next 14 does not ship useLinkStatus.
 */
export function PendingNavLink({
  href,
  children,
  className,
  showInlineLoader = true,
  onClick,
  ...rest
}: PendingNavLinkProps) {
  const pathname = usePathname();
  const [target, setTarget] = useState<string | null>(null);
  const hrefString = typeof href === "string" ? href : href.pathname || "";
  const busy = target != null && target === hrefString;

  useEffect(() => {
    if (target == null) return;
    if (pathname === target || (target !== "/" && pathname.startsWith(`${target}/`))) {
      setTarget(null);
    }
  }, [pathname, target]);

  return (
    <Link
      {...rest}
      href={href}
      prefetch
      className={className}
      aria-busy={busy || undefined}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (pathname === hrefString) return;
        setTarget(hrefString);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("il:nav-pending", { detail: { href: hrefString } }));
        }
      }}
    >
      {showInlineLoader ? (
        <span className="inline-flex items-center gap-1.5">
          {busy ? <BrandLoader size="inline" label="Loading" /> : null}
          {children}
        </span>
      ) : (
        children
      )}
    </Link>
  );
}
