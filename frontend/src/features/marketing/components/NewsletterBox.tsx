// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useId, useState, type FormEvent } from "react";

import { subscribeNewsletter } from "@/features/marketing/lib/subscribeNewsletter";
import { NEWSLETTER_ENDPOINT } from "@/shared/config/newsletter";

type NewsletterBoxProps = {
  heading?: string;
  body?: string;
};

/**
 * Inline email capture. POSTs JSON `{ email }` to NEWSLETTER_ENDPOINT (default `/api/newsletter`).
 */
export function NewsletterBox({
  heading = "Daily horoscope in your inbox",
  body = "Get a short daily horoscope note, moon phase updates and Mercury retrograde reminders. Free, plain language, no spam.",
}: NewsletterBoxProps) {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  if (!NEWSLETTER_ENDPOINT) return null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const result = await subscribeNewsletter(NEWSLETTER_ENDPOINT, email);
    if (result.ok) {
      setStatus("success");
      setMessage(result.message);
      setEmail("");
    } else {
      setStatus("error");
      setMessage(result.message);
    }
  }

  return (
    <section
      aria-label="Daily horoscope email signup"
      className="rounded-2xl bg-surface-container-low p-8 shadow-card sm:p-10"
    >
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <h2 className="font-headline-lg text-headline-lg text-ink-primary">{heading}</h2>
        <p className="font-body-md text-body-md leading-relaxed text-ink-secondary">{body}</p>
        <form
          onSubmit={onSubmit}
          className="mx-auto flex max-w-md flex-col items-center justify-center gap-3 pt-2 sm:flex-row"
        >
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
            placeholder="Enter your email address"
            className="w-full rounded-xl bg-surface-card px-4 py-3 font-body-sm text-body-sm text-ink-primary shadow-card outline-none placeholder:text-ink-muted focus:ring-1 focus:ring-primary disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-primary px-6 py-3 font-body-sm text-body-sm font-medium tracking-wide text-on-primary shadow-card transition-colors hover:bg-[var(--il-accent-dark)] disabled:opacity-60 sm:w-auto"
          >
            {status === "loading" ? "Joining" : "Subscribe"}
          </button>
        </form>
        <p className="font-body-sm text-body-sm text-ink-muted">
          You&apos;ll get a confirmation email. Unsubscribe any time.
        </p>
        {message ? (
          <p
            role="status"
            className={
              status === "success"
                ? "pt-1 font-body-sm text-body-sm text-ink-primary"
                : "pt-1 font-body-sm text-body-sm text-error"
            }
          >
            {message}
          </p>
        ) : null}
      </div>
    </section>
  );
}
