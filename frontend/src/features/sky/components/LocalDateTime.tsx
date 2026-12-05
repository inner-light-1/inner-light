// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";

function formatParts(utc: string, timeZone: string): { date: string; time: string; zone: string } {
  const date = new Date(utc);
  const dateFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return {
    date: dateFmt.format(date),
    time: timeFmt.format(date),
    zone: timeZone === "UTC" ? "UTC" : "",
  };
}

type LocalDateTimeProps = {
  utc: string;
  /** date | time | both (default both as "date time") */
  mode?: "date" | "time" | "both";
  className?: string;
};

/** Client-side local date/time from a UTC ISO stamp; falls back to UTC with a UTC label. */
export function LocalDateTime({ utc, mode = "both", className }: LocalDateTimeProps) {
  const [label, setLabel] = useState(() => {
    const parts = formatParts(utc, "UTC");
    if (mode === "date") return `${parts.date} UTC`;
    if (mode === "time") return `${parts.time} UTC`;
    return `${parts.date} ${parts.time} UTC`;
  });

  useEffect(() => {
    let timeZone = "UTC";
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      timeZone = "UTC";
    }
    const parts = formatParts(utc, timeZone);
    const zoneSuffix = parts.zone ? ` ${parts.zone}` : "";
    if (mode === "date") setLabel(`${parts.date}${zoneSuffix}`);
    else if (mode === "time") setLabel(`${parts.time}${zoneSuffix}`);
    else setLabel(`${parts.date} ${parts.time}${zoneSuffix}`);
  }, [utc, mode]);

  return (
    <time dateTime={utc} className={className}>
      {label}
    </time>
  );
}

type LocalDateTimeCellsProps = {
  utc: string;
};

/** Separate date and time cells for tables. */
export function LocalDateTimeCells({ utc }: LocalDateTimeCellsProps) {
  const [parts, setParts] = useState(() => formatParts(utc, "UTC"));

  useEffect(() => {
    let timeZone = "UTC";
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      timeZone = "UTC";
    }
    setParts(formatParts(utc, timeZone));
  }, [utc]);

  return (
    <>
      <td>
        <time dateTime={utc}>
          {parts.date}
          {parts.zone ? ` ${parts.zone}` : ""}
        </time>
      </td>
      <td>
        <time dateTime={utc}>
          {parts.time}
          {parts.zone ? ` ${parts.zone}` : ""}
        </time>
      </td>
    </>
  );
}
