// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";
import type { ReactNode } from "react";

import { AuthorByline } from "@/features/marketing/components/AuthorByline";
import { BrandLogo } from "@/features/marketing/components/BrandLogo";
import {
  FOOTER_BRAND_LINKS,
  FOOTER_SECTIONS,
  FOOTER_SOCIAL,
  FOOTER_TAGLINE,
  getSourceCodeUrl,
  type FooterSection,
  type FooterSocialLink,
} from "@/features/marketing/lib/footer";
import { site } from "@/shared/config/site";

const linkClass =
  "inline-flex w-fit text-body-sm text-ink-secondary transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const socialClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-hairline bg-surface text-ink-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function FooterNavList({ section }: { section: FooterSection }) {
  const headingId = `footer-${section.id}`;

  return (
    <nav aria-labelledby={headingId} className="flex min-w-0 flex-col gap-3">
      <h2
        id={headingId}
        className="font-label-caps text-label-caps uppercase tracking-wider text-ink-primary"
      >
        {section.title}
      </h2>
      <ul className="flex flex-col gap-2">
        {section.links.map((item) => (
          <li key={`${section.id}|${item.href}|${item.label}`}>
            <Link href={item.href} className={linkClass}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SocialIcon({ id }: { id: FooterSocialLink["id"] }) {
  const icons: Record<FooterSocialLink["id"], ReactNode> = {
    instagram: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
    facebook: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden>
        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
      </svg>
    ),
    youtube: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136c-1.871-.502-9.376-.502-9.376-.502s-7.504 0-9.377.502a3.016 3.016 0 0 0-2.122 2.136c-.5 1.884-.5 5.814-.5 5.814s0 3.93.5 5.814a3.016 3.016 0 0 0 2.122 2.136c1.873.502 9.377.502 9.377.502s7.505 0 9.377-.502a3.016 3.016 0 0 0 2.122-2.136c.5-1.884.5-5.814.5-5.814s0-3.93-.5-5.814zm-13.498 9.314v-7l6.188 3.5-6.188 3.5z" />
      </svg>
    ),
    threads: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden>
        <path d="M12.186 3c-3.9 0-6.686 2.43-6.686 6.186 0 2.34 1.14 3.96 3.12 4.86-.24.54-.54 1.14-.9 1.68C6.306 17.526 5.106 19.2 5.106 21h2.34c0-1.38.84-2.7 2.16-4.02.54-.54 1.14-1.02 1.74-1.44.66.12 1.38.18 2.16.18 3.9 0 6.684-2.43 6.684-6.186C20.19 5.43 17.406 3 12.186 3zm0 2.16c2.58 0 4.524 1.5 4.524 4.026 0 2.52-1.944 4.02-4.524 4.02-.66 0-1.26-.06-1.8-.18.42-.54.78-1.08 1.08-1.62 1.02.3 1.86.42 2.7.42 1.56 0 2.46-.72 2.46-2.04 0-1.32-.9-2.04-2.46-2.04-1.98 0-3.36 1.14-3.9 2.94-.18.54-.3 1.14-.36 1.74-.72-.42-1.32-.96-1.74-1.62-.48-.78-.72-1.68-.72-2.76 0-2.526 1.944-4.026 4.524-4.026z" />
      </svg>
    ),
    email: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          className="stroke-current"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7.5 12 13l8-5.5M5.5 18h13A1.5 1.5 0 0 0 20 16.5v-9A1.5 1.5 0 0 0 18.5 6h-13A1.5 1.5 0 0 0 4 7.5v9A1.5 1.5 0 0 0 5.5 18Z"
        />
      </svg>
    ),
  };

  return icons[id];
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-space-xl w-full border-t border-border-hairline bg-surface-container-low pb-12 pt-space-xl">
      <div className="shell-container">
        <div className="grid grid-cols-1 gap-10 border-b border-border-hairline pb-12 md:grid-cols-2 lg:grid-cols-6">
          <section
            aria-labelledby="footer-inner-light"
            className="space-y-4 pr-0 lg:col-span-2 lg:pr-6"
          >
            <h2 id="footer-inner-light" className="sr-only">
              {site.name}
            </h2>
            <Link
              href="/"
              aria-label={`${site.name} home`}
              className="inline-flex w-fit items-center gap-2.5 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <BrandLogo className="h-7 w-auto" />
              <span className="font-headline-md text-headline-md text-ink-primary">{site.name}</span>
            </Link>
            <p className="font-body-sm text-body-sm leading-relaxed text-ink-secondary">
              {FOOTER_TAGLINE}
            </p>
            <AuthorByline />
            <ul className="flex items-center gap-3 pt-2 text-ink-muted">
              {FOOTER_SOCIAL.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-label={
                      item.id === "email"
                        ? `Email ${site.name}`
                        : `${site.name} on ${item.label}`
                    }
                    className={socialClass}
                    {...(item.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <SocialIcon id={item.id} />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {FOOTER_SECTIONS.map((section) => (
            <FooterNavList key={section.id} section={section} />
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-6 pt-8 md:flex-row">
          <nav aria-label="Legal">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-body-sm text-body-sm text-ink-muted md:justify-start">
              {FOOTER_BRAND_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-1 text-center font-label-data text-label-data text-ink-muted md:text-right">
            <p>
              © {year} {site.name}. All rights reserved.
            </p>
            <p className="text-[11px] text-outline">
              Calculations governed by Swiss Ephemeris and Lahiri Ayanamsha algorithms.
            </p>
            {(() => {
              const sourceUrl = getSourceCodeUrl();
              return sourceUrl ? (
                <p className="text-[11px] text-outline">
                  <a
                    href={sourceUrl}
                    className="transition-colors hover:text-primary"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Source code
                  </a>
                </p>
              ) : null;
            })()}
            <p className="text-[11px] text-outline">
              <a
                href="https://astrodir.com/item/inner-light?utm_source=badge&utm_medium=referral&utm_campaign=listed_badge&utm_content=text_link"
                data-astrodir-verification="astrodir-d15b9739fae759c6f85588336b83f2e8"
                className="transition-colors hover:text-primary"
                rel="noopener noreferrer"
                target="_blank"
              >
                Inner Light on AstroDir
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
