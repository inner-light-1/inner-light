// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useId, useState, type FormEvent } from "react";

import {
  dismissNewsletterSlide,
  isNewsletterSlideDismissed,
} from "@/features/marketing/lib/newsletterSlideDismissal";
import { subscribeNewsletter } from "@/features/marketing/lib/subscribeNewsletter";
import { NEWSLETTER_ENDPOINT } from "@/shared/config/newsletter";

const SCROLL_RATIO = 0.4;
const DELAY_MS = 30_000;

/**
 * Non-blocking bottom sheet signup. Appears after scroll or delay, not on first paint.
 */
export function NewsletterSlideIn() {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!NEWSLETTER_ENDPOINT) return undefined;
    if (isNewsletterSlideDismissed()) return undefined;

    let triggered = false;
    function reveal() {
      if (triggered) return;
      triggered = true;
      if (!isNewsletterSlideDismissed()) {
        setOpen(true);
      }
    }

    function onScroll() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) return;
      const ratio = window.scrollY / maxScroll;
      if (ratio >= SCROLL_RATIO) reveal();
    }

    const timer = window.setTimeout(reveal, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      triggered = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function close() {
    dismissNewsletterSlide();
    setOpen(false);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const result = await subscribeNewsletter(NEWSLETTER_ENDPOINT, email);
    if (result.ok) {
      setStatus("success");
      setMessage(result.message);
      setEmail("");
      dismissNewsletterSlide();
      window.setTimeout(() => setOpen(false), 2400);
    } else {
      setStatus("error");
      setMessage(result.message);
    }
  }

  if (!NEWSLETTER_ENDPOINT || !open) return null;

  return (
    <div
      role="dialog"
      aria-label="Newsletter signup"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-3 sm:px-4 sm:pb-4"
    >
      <div className="pointer-events-auto w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-card sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="space-y-1 pr-2 text-left">
            <p className="font-body-md text-body-md font-medium text-ink-primary">
              Daily horoscope in your inbox
            </p>
            <p className="font-body-sm text-body-sm text-ink-secondary">
              Short daily notes, moon updates and Mercury retrograde reminders.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Dismiss newsletter signup"
            className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center rounded-xl border border-outline-variant font-body-sm text-body-sm text-ink-secondary hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            ×
          </button>
        </div>
        <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor={inputId}>
            Email
          </label>
          <input
            id={inputId}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status !== "idle" && status !== "loading") setStatus("idle");
            }}
            disabled={status === "loading"}
            placeholder="Your email"
            className="w-full min-w-0 flex-1 rounded-xl bg-surface-card px-4 py-3 font-body-sm text-body-sm text-ink-primary outline-none placeholder:text-ink-muted focus:ring-1 focus:ring-primary disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-3 font-body-sm text-body-sm font-medium text-on-primary transition-colors hover:bg-[var(--il-accent-dark)] disabled:opacity-60"
          >
            {status === "loading" ? "Joining" : "Subscribe"}
          </button>
        </form>
        <p className="mt-2 font-body-sm text-body-sm text-ink-muted">
          You&apos;ll get a confirmation email. Unsubscribe any time.
        </p>
        {message ? (
          <p
            role="status"
            className={
              status === "success"
                ? "mt-2 font-body-sm text-body-sm text-ink-primary"
                : "mt-2 font-body-sm text-body-sm text-error"
            }
          >
            {message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
