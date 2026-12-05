// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type ChartChoice = "western" | "vedic";

const STORAGE_KEY = "inner-light-chart-system";
const CHANGE_EVENT = "il:chart-choice";

export function chartChoiceHref(choice: ChartChoice): string {
  return choice === "vedic" ? "/astrology/birth-chart" : "/astrology/western-natal-chart";
}

export function readChartChoice(): ChartChoice {
  try {
    return localStorage.getItem(STORAGE_KEY) === "vedic" ? "vedic" : "western";
  } catch {
    return "western";
  }
}

export function writeChartChoice(choice: ChartChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // private mode
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeChartChoice(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
