// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { isValidNewsletterEmail } from "@/shared/lib/newsletterEmail";

export type SubscribeNewsletterResult = {
  ok: boolean;
  message: string;
};

export async function subscribeNewsletter(
  endpoint: string,
  email: string,
): Promise<SubscribeNewsletterResult> {
  const trimmed = email.trim();
  if (!isValidNewsletterEmail(trimmed)) {
    return { ok: false, message: "Enter a valid email address." };
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: trimmed }),
    });
  } catch {
    return { ok: false, message: "Something went wrong. Try again later." };
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  const record = data !== null && typeof data === "object" ? (data as Record<string, unknown>) : null;
  const serverMessage =
    typeof record?.message === "string"
      ? record.message
      : typeof record?.error === "string"
        ? record.error
        : null;

  if (response.ok) {
    return {
      ok: true,
      message: serverMessage ?? "Check your inbox to confirm your subscription.",
    };
  }

  if (response.status === 503 && serverMessage) {
    return { ok: false, message: serverMessage };
  }

  return {
    ok: false,
    message: serverMessage ?? "Something went wrong. Try again later.",
  };
}
