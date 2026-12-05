// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import Link from "next/link";

type ChoghadiyaExplainerBodyProps = {
  citySlug: string;
};

export function ChoghadiyaExplainerBody({ citySlug }: ChoghadiyaExplainerBodyProps) {
  return (
    <>
      <p>
        Choghadiya splits local daylight into eight equal watches and local night into eight more,
        timed from sunrise and sunset for the city and date on this page. Each watch is named Amrit,
        Shubh, Labh, Chal, Rog, Kaal, or Udveg. The weekday sets which name opens the day sequence;
        night follows its own fixed rotation.
      </p>
      <p>
        The day and night tables list clock start and end times for each watch. Amrit, Shubh, and Labh
        are traditionally read as favorable for new beginnings; Rog, Kaal, and Udveg call for caution;
        Chal is mixed. These are electional labels for this place, not predictions of how the day will
        unfold.
      </p>
      <p>
        <strong className="font-medium text-on-surface">Use it today:</strong> locate the watch that
        contains the hour you plan to act in, then open{" "}
        <Link href="/panchang/rahu-kaal" className="text-primary hover:text-primary-container">
          Rahu Kaal
        </Link>{" "}
        and the{" "}
        <Link href={`/panchang/${citySlug}`} className="text-primary hover:text-primary-container">
          Panchang for this city
        </Link>{" "}
        to see whether Rahu Kaal or the lunar limbs overlap before you rely on a Shubh or Labh window.
      </p>
    </>
  );
}
