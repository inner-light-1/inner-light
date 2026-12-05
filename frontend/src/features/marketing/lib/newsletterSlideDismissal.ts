// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export const NEWSLETTER_SLIDE_DISMISS_KEY = "inner-light-newsletter-slide-dismissed";

const DISMISS_MS = 14 * 24 * 60 * 60 * 1000;

export function isNewsletterSlideDismissed(): boolean {
  try {
    const raw = localStorage.getItem(NEWSLETTER_SLIDE_DISMISS_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt)) return false;
    return Date.now() - dismissedAt < DISMISS_MS;
  } catch {
    return false;
  }
}

export function dismissNewsletterSlide(): void {
  try {
    localStorage.setItem(NEWSLETTER_SLIDE_DISMISS_KEY, String(Date.now()));
  } catch {
    // private mode: still hide for this session via component state
  }
}
