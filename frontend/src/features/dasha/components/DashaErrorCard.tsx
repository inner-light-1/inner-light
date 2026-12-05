// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

type DashaErrorCardProps = {
  message: string;
  onRetry: () => void;
};

export function DashaErrorCard({ message, onRetry }: DashaErrorCardProps) {
  return (
    <div
      role="alert"
      className="border border-outline-variant bg-error-container p-6 text-on-error-container"
    >
      <p className="font-mono text-label-sm uppercase tracking-wider">Dasha unavailable</p>
      <p className="mt-2 font-serif text-title-lg">We could not calculate this timeline.</p>
      <p className="mt-2 text-body-md">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface"
      >
        Try again
      </button>
    </div>
  );
}
