// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { BrandLogo } from "@/features/marketing/components/BrandLogo";
import {
  ASTROLOGY_LINKS,
  BLOG_HREF,
  FESTIVALS_HREF,
  HOROSCOPE_GROUPS,
  HOROSCOPE_LINKS,
  HOROSCOPES_HREF,
  LEARN_HREF,
  NUMEROLOGY_HREF,
  NUMEROLOGY_LINKS,
  PANCHANG_HREF,
  PANCHANG_LINKS,
  astrologySectionActive,
  blogPageActive,
  dailyLinkActive,
  dailySectionActive,
  festivalsPageActive,
  learnPageActive,
  numerologyLinkActive,
  numerologyPageActive,
  numerologySectionActive,
  panchangLinkActive,
  panchangPageActive,
  panchangSectionActive,
  pathIsUnder,
} from "@/features/marketing/lib/nav";
import {
  chartChoiceHref,
  readChartChoice,
  subscribeChartChoice,
  type ChartChoice,
} from "@/features/marketing/lib/chartChoice";
import { site } from "@/shared/config/site";

type OpenMenu = "astrology" | "horoscopes" | "panchang" | "numerology" | null;

function navTriggerClass(active: boolean): string {
  return [
    "flex items-center gap-1 whitespace-nowrap border-b py-1 font-body-sm text-body-sm transition-colors",
    active
      ? "border-primary font-medium text-primary"
      : "border-transparent text-on-surface-variant hover:text-ink-primary",
  ].join(" ");
}

function ctaClass(): string {
  // Match calculator / newsletter primary CTAs (bg-primary), not primary-container.
  return "hidden min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 font-body-sm text-body-sm font-medium tracking-wide text-on-primary shadow-sm transition-colors hover:bg-[var(--il-accent-dark)] hover:shadow sm:inline-flex";
}

function dropdownItemClass(active: boolean): string {
  return [
    "flex w-full items-center rounded-lg px-3 py-2.5 font-body-sm text-body-sm transition-colors",
    active
      ? "bg-surface-container font-medium text-primary"
      : "text-ink-secondary hover:bg-surface-container-low hover:text-primary",
  ].join(" ");
}

function ChevronIcon({ open }: { open?: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 text-secondary transition-transform duration-200 ${open ? "rotate-180 text-primary" : ""}`}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
    >
      <path className="stroke-current" strokeWidth="1.5" d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path className="stroke-current" strokeWidth="1.5" d="m4 4 12 12M16 4 4 16" />
    </svg>
  ) : (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path className="stroke-current" strokeWidth="1.5" d="M3 5h14M3 10h14M3 15h14" />
    </svg>
  );
}

function DropdownRoot({
  menu,
  setOpenMenu,
  children,
}: {
  menu: OpenMenu;
  setOpenMenu: (value: OpenMenu) => void;
  children: ReactNode;
}) {
  return (
    <div
      className="relative flex items-center"
      onMouseEnter={() => setOpenMenu(menu)}
      onMouseLeave={() => setOpenMenu(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpenMenu(null);
        }
      }}
    >
      {children}
    </div>
  );
}

function DesktopMenu({
  open,
  labelledBy,
  children,
}: {
  open: boolean;
  labelledBy: string;
  children: ReactNode;
}) {
  // Visibility is driven only by React open state. Do not use group-hover /
  // group-focus-within fallbacks — those keep the panel open after the pointer
  // leaves while the trigger still has focus from a click.
  return (
    <div
      className="absolute left-0 top-full z-40 pt-1"
      inert={!open ? true : undefined}
    >
      <div
        role="menu"
        aria-labelledby={labelledBy}
        data-open={open ? "true" : "false"}
        className="nav-dropdown-panel flex w-60 flex-col rounded-md border border-outline-variant/60 bg-surface-container-lowest p-2 shadow-lg"
      >
        {children}
      </div>
    </div>
  );
}

function MenuLink({
  href,
  active,
  children,
  onNavigate,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      aria-current={active ? "page" : undefined}
      onClick={() => {
        onNavigate?.();
        if (href.includes("#")) {
          window.setTimeout(() => window.dispatchEvent(new Event("hashchange")), 0);
        }
      }}
      className={dropdownItemClass(active)}
    >
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hash, setHash] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const astrologyId = useId();
  const dailyMenuId = useId();
  const panchangMenuId = useId();
  const numerologyMenuId = useId();
  const mobileNavId = useId();

  const chartChoice = useSyncExternalStore(
    subscribeChartChoice,
    readChartChoice,
    (): ChartChoice => "western",
  );
  const chartHref = chartChoiceHref(chartChoice);
  const astrologyActive = astrologySectionActive(pathname);
  const dailyClusterActive = dailySectionActive(pathname);
  const panchangActive = panchangPageActive(pathname);
  const panchangClusterActive = panchangSectionActive(pathname);
  const numerologyActive = numerologyPageActive(pathname);
  const numerologyClusterActive = numerologySectionActive(pathname);
  const learnActive = learnPageActive(pathname);
  const festivalsActive = festivalsPageActive(pathname);
  const blogActive = blogPageActive(pathname);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setHash(typeof window === "undefined" ? "" : window.location.hash.replace(/^#/, ""));
  }, [pathname]);

  useEffect(() => {
    function onHashChange() {
      setHash(window.location.hash.replace(/^#/, ""));
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      setMobileOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <header
      ref={headerRef}
      className="site-header fixed inset-x-0 top-0 z-50 border-b border-border-hairline bg-surface/95 backdrop-blur-md"
    >
      <div className="shell-container flex h-20 items-center justify-between gap-6">
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          <Link
            href="/"
            aria-label={`${site.name} home`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <BrandLogo className="h-8 w-auto" priority />
            <span className="font-headline-md text-headline-md tracking-tight text-ink-primary">
              {site.name}
            </span>
            <span className="font-label-data text-[10px] font-normal tracking-normal text-ink-muted">
              .live
            </span>
          </Link>
        </div>

          <nav aria-label="Primary" className="hidden h-full items-center gap-7 xl:flex">
            <DropdownRoot menu="astrology" setOpenMenu={setOpenMenu}>
              <button
                id={astrologyId}
                type="button"
                className={navTriggerClass(astrologyActive)}
                aria-expanded={openMenu === "astrology"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu(openMenu === "astrology" ? null : "astrology")}
              >
                Astrology
                <ChevronIcon open={openMenu === "astrology"} />
              </button>
              <DesktopMenu open={openMenu === "astrology"} labelledBy={astrologyId}>
                {ASTROLOGY_LINKS.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    active={pathIsUnder(pathname, item.href)}
                  >
                    {item.label}
                  </MenuLink>
                ))}
              </DesktopMenu>
            </DropdownRoot>

            <DropdownRoot menu="horoscopes" setOpenMenu={setOpenMenu}>
              <div className={navTriggerClass(dailyClusterActive)}>
                <Link
                  href={HOROSCOPES_HREF}
                  aria-current={pathIsUnder(pathname, HOROSCOPES_HREF) ? "page" : undefined}
                >
                  Horoscopes
                </Link>
                <button
                  id={dailyMenuId}
                  type="button"
                  aria-label="Horoscope pages"
                  aria-expanded={openMenu === "horoscopes"}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(openMenu === "horoscopes" ? null : "horoscopes")}
                >
                  <ChevronIcon open={openMenu === "horoscopes"} />
                </button>
              </div>
              <DesktopMenu open={openMenu === "horoscopes"} labelledBy={dailyMenuId}>
                {HOROSCOPE_GROUPS.map((group, index) => (
                  <div key={group.map((item) => item.href).join("|")}>
                    {index > 0 ? (
                      <div className="my-1 border-t border-outline-variant/60" role="separator" />
                    ) : null}
                    {group.map((item) => (
                      <MenuLink
                        key={`${item.label}|${item.href}`}
                        href={item.href}
                        active={dailyLinkActive(pathname, item.href, hash)}
                      >
                        {item.label}
                      </MenuLink>
                    ))}
                  </div>
                ))}
              </DesktopMenu>
            </DropdownRoot>

            <DropdownRoot menu="panchang" setOpenMenu={setOpenMenu}>
              <div className={navTriggerClass(panchangClusterActive)}>
                <Link href={PANCHANG_HREF} aria-current={panchangActive ? "page" : undefined}>
                  Panchang
                </Link>
                <button
                  id={panchangMenuId}
                  type="button"
                  aria-label="Panchang tools"
                  aria-expanded={openMenu === "panchang"}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(openMenu === "panchang" ? null : "panchang")}
                >
                  <ChevronIcon open={openMenu === "panchang"} />
                </button>
              </div>
              <DesktopMenu open={openMenu === "panchang"} labelledBy={panchangMenuId}>
                {PANCHANG_LINKS.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    active={panchangLinkActive(pathname, item.href)}
                  >
                    {item.label}
                  </MenuLink>
                ))}
              </DesktopMenu>
            </DropdownRoot>

            <DropdownRoot menu="numerology" setOpenMenu={setOpenMenu}>
              <div className={navTriggerClass(numerologyClusterActive)}>
                <Link
                  href={NUMEROLOGY_HREF}
                  aria-current={numerologyActive ? "page" : undefined}
                >
                  Numerology
                </Link>
                <button
                  id={numerologyMenuId}
                  type="button"
                  aria-label="Numerology tools"
                  aria-expanded={openMenu === "numerology"}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(openMenu === "numerology" ? null : "numerology")}
                >
                  <ChevronIcon open={openMenu === "numerology"} />
                </button>
              </div>
              <DesktopMenu open={openMenu === "numerology"} labelledBy={numerologyMenuId}>
                {NUMEROLOGY_LINKS.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    active={numerologyLinkActive(pathname, item.href)}
                  >
                    {item.label}
                  </MenuLink>
                ))}
              </DesktopMenu>
            </DropdownRoot>

            <Link
              href={LEARN_HREF}
              className={navTriggerClass(learnActive)}
              aria-current={learnActive ? "page" : undefined}
            >
              Learn
            </Link>
            <Link
              href={FESTIVALS_HREF}
              className={navTriggerClass(festivalsActive)}
              aria-current={festivalsActive ? "page" : undefined}
            >
              Festivals
            </Link>
            <Link
              href={BLOG_HREF}
              className={navTriggerClass(blogActive)}
              aria-current={blogActive ? "page" : undefined}
            >
              Blog
            </Link>
          </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link href={chartHref} className={ctaClass()}>
            Create Your Birth Chart
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-on-surface transition-colors hover:bg-surface-container-low hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls={mobileNavId}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          id={mobileNavId}
          aria-label="Primary"
          className="mobile-nav-panel mt-4 max-h-[min(70vh,32rem)] overflow-y-auto rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-4 font-mono text-label-sm uppercase tracking-wider">
            <div className="border-b border-outline-variant/50 pb-3">
              <p className="mb-2 font-semibold text-primary">Astrology</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {ASTROLOGY_LINKS.map((item) => {
                  const active = pathIsUnder(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMobile}
                      className={`py-1.5 text-[11px] transition-colors ${
                        active ? "text-primary" : "text-on-surface-variant hover:text-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-b border-outline-variant/50 pb-3">
              <p className="mb-2 font-semibold text-primary">Horoscopes</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {HOROSCOPE_LINKS.map((item) => {
                  const active = dailyLinkActive(pathname, item.href, hash);
                  return (
                    <Link
                      key={`${item.label}|${item.href}`}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        closeMobile();
                        if (item.href.includes("#")) {
                          window.setTimeout(() => window.dispatchEvent(new Event("hashchange")), 0);
                        }
                      }}
                      className={`py-1.5 text-[11px] transition-colors ${
                        active ? "text-primary" : "text-on-surface-variant hover:text-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-b border-outline-variant/50 pb-3">
              <p className="mb-2 font-semibold text-primary">Panchang &amp; Numerology</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {[...PANCHANG_LINKS, ...NUMEROLOGY_LINKS].map((item) => {
                  const active =
                    item.href.startsWith("/panchang")
                      ? panchangLinkActive(pathname, item.href)
                      : numerologyLinkActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={closeMobile}
                      className={`py-1.5 text-[11px] transition-colors ${
                        active ? "text-primary" : "text-on-surface-variant hover:text-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-b border-outline-variant/50 pb-3">
              <Link
                href={LEARN_HREF}
                aria-current={learnActive ? "page" : undefined}
                onClick={closeMobile}
                className={learnActive ? "font-semibold text-primary" : "text-on-surface hover:text-primary"}
              >
                Learn
              </Link>
              <Link
                href={FESTIVALS_HREF}
                aria-current={festivalsActive ? "page" : undefined}
                onClick={closeMobile}
                className={
                  festivalsActive ? "font-semibold text-primary" : "text-on-surface hover:text-primary"
                }
              >
                Festivals
              </Link>
              <Link
                href={BLOG_HREF}
                aria-current={blogActive ? "page" : undefined}
                onClick={closeMobile}
                className={blogActive ? "font-semibold text-primary" : "text-on-surface hover:text-primary"}
              >
                Blog
              </Link>
            </div>

            <Link
              href={chartHref}
              onClick={closeMobile}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 font-body-sm text-body-sm font-medium text-on-primary transition-colors hover:bg-[var(--il-accent-dark)]"
            >
              Create Your Birth Chart
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
