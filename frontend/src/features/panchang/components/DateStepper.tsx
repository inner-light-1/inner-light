// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

type DateStepperProps = {
  date: string;
  today?: string;
  pending?: boolean;
  onShiftDate: (days: number) => void;
  onToday: () => void;
};

const buttonClass =
  "min-w-0 flex-1 whitespace-normal rounded px-1 py-2 text-center font-mono text-label-sm uppercase tracking-wider disabled:opacity-40";

/** Prev / Today / Next — shared by the calculator form and city almanac pages. */
export function DateStepper({
  date,
  today,
  pending = false,
  onShiftDate,
  onToday,
}: DateStepperProps) {
  const onTodayDate = Boolean(today && date === today);

  return (
    <div className="min-w-0">
      <p className="mb-1 block font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
        Date
      </p>
      <div className="flex min-w-0 w-full gap-1 rounded-lg bg-surface-container-low p-1">
        <button
          type="button"
          disabled={pending || !date}
          onClick={() => onShiftDate(-1)}
          aria-label="Previous day"
          className={`${buttonClass} text-secondary hover:bg-surface-container hover:text-on-surface`}
        >
          Prev
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onToday}
          aria-current={onTodayDate ? "date" : undefined}
          className={
            onTodayDate
              ? `${buttonClass} bg-surface-container-lowest text-primary`
              : `${buttonClass} text-secondary hover:bg-surface-container hover:text-on-surface`
          }
        >
          Today
        </button>
        <button
          type="button"
          disabled={pending || !date}
          onClick={() => onShiftDate(1)}
          aria-label="Next day"
          className={`${buttonClass} text-secondary hover:bg-surface-container hover:text-on-surface`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
