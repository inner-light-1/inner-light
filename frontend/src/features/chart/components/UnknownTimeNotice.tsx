// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

type UnknownTimeNoticeProps = {
  note?: string | null;
  moonSignMayChange?: boolean;
};

export function UnknownTimeNotice({ note, moonSignMayChange = false }: UnknownTimeNoticeProps) {
  return (
    <div className="border border-outline-variant bg-surface-container-low p-4 text-body-md text-on-surface">
      <p className="font-serif text-headline-sm text-on-surface">Birth time unknown</p>
      <p className="mt-2 text-on-surface-variant">
        {note ??
          "The rising sign and the houses are calculated from birth time. With time unknown, the chart still shows planetary signs from the date and place. A guessed noon time is not substituted."}
      </p>
      {moonSignMayChange ? (
        <p className="mt-2 text-on-surface-variant">Moon sign may change that day.</p>
      ) : null}
    </div>
  );
}
