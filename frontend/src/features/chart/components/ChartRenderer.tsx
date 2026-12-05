// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import {
  useEffect,
  useId,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";

import { englishLabel, SIGN_KEYS, SIGNS, signChartLabel, signNumber } from "@/shared/i18n/labels";

import { formatDms } from "@/features/chart/lib/formatDegree";

import { AstroIcon } from "./AstroIcon";
import type { ChartHouse, ChartPlanet, ChartRendererProps, ChartStyle } from "./ChartRenderer.types";

export type { ChartRendererProps, ChartStyle } from "./ChartRenderer.types";

const VIEW_SIZE = 600;

type Cell = { x: number; y: number };

type PlanetAnchor = {
  planet: ChartPlanet;
  x: number;
  y: number;
};

type PlanetInteraction = {
  activeName: string | null;
  detailId: string;
  onHover: (planet: ChartPlanet, x: number, y: number) => void;
  onLeave: () => void;
  onToggle: (planet: ChartPlanet, x: number, y: number) => void;
};

/** House 1 at top centre; clockwise from the native's left. */
const NORTH_CELLS: Record<number, Cell> = {
  1: { x: 300, y: 130 },
  2: { x: 145, y: 70 },
  3: { x: 80, y: 165 },
  4: { x: 155, y: 300 },
  5: { x: 80, y: 435 },
  6: { x: 145, y: 530 },
  7: { x: 300, y: 470 },
  8: { x: 455, y: 530 },
  9: { x: 520, y: 435 },
  10: { x: 445, y: 300 },
  11: { x: 520, y: 165 },
  12: { x: 455, y: 70 },
};

const NORTH_NUMBERS: Record<number, Cell> = {
  1: { x: 300, y: 245 },
  2: { x: 145, y: 90 },
  3: { x: 75, y: 160 },
  4: { x: 235, y: 305 },
  5: { x: 75, y: 445 },
  6: { x: 145, y: 520 },
  7: { x: 300, y: 365 },
  8: { x: 455, y: 520 },
  9: { x: 525, y: 445 },
  10: { x: 365, y: 305 },
  11: { x: 525, y: 160 },
  12: { x: 455, y: 90 },
};

/** Sign-fixed South Indian: Mesha at top row, second cell. */
const SOUTH_SIGN_CELL: Record<number, { col: number; row: number }> = {
  12: { col: 0, row: 0 },
  1: { col: 1, row: 0 },
  2: { col: 2, row: 0 },
  3: { col: 3, row: 0 },
  4: { col: 3, row: 1 },
  5: { col: 3, row: 2 },
  6: { col: 3, row: 3 },
  7: { col: 2, row: 3 },
  8: { col: 1, row: 3 },
  9: { col: 0, row: 3 },
  10: { col: 0, row: 2 },
  11: { col: 0, row: 1 },
};

function groupByHouse(planets: ChartPlanet[]): Map<number, ChartPlanet[]> {
  const groups = new Map<number, ChartPlanet[]>();
  for (const planet of planets) {
    if (planet.house == null) continue;
    const list = groups.get(planet.house) ?? [];
    list.push(planet);
    groups.set(planet.house, list);
  }
  return groups;
}

function groupBySignNumber(planets: ChartPlanet[]): Map<number, ChartPlanet[]> {
  const groups = new Map<number, ChartPlanet[]>();
  for (const planet of planets) {
    const num = signNumber(planet.sign);
    if (num == null) continue;
    const list = groups.get(num) ?? [];
    list.push(planet);
    groups.set(num, list);
  }
  return groups;
}

function planetLine(planet: ChartPlanet): string {
  const retro = planet.retrograde ? " R" : "";
  if (planet.degree == null) return `${planet.abbrev}${retro}`;
  return `${planet.abbrev} ${formatDms(planet.degree)}${retro}`;
}

/** Plain-text summary for native SVG <title> tooltips / screen readers. */
function planetDetailSummary(planet: ChartPlanet): string {
  const parts: string[] = [englishLabel("planet", planet.name)];
  if (planet.degree != null) parts.push(formatDms(planet.degree));
  parts.push(englishLabel("sign", planet.sign));
  if (planet.house != null) parts.push(`House ${planet.house}`);
  if (planet.nakshatra) {
    const pada = planet.pada != null ? ` pada ${planet.pada}` : "";
    parts.push(`${englishLabel("nakshatra", planet.nakshatra)}${pada}`);
  }
  if (planet.rashiLord) parts.push(`Sign lord ${englishLabel("planet", planet.rashiLord)}`);
  if (planet.nakshatraLord) {
    parts.push(`Nakshatra lord ${englishLabel("planet", planet.nakshatraLord)}`);
  }
  if (planet.retrograde) parts.push("Retrograde");
  return parts.join(" · ");
}

function rashiInHouse(houses: ChartHouse[] | undefined, house: number, lagnaSign?: string | null): number | undefined {
  const listed = houses?.find((item) => item.number === house);
  if (listed) return signNumber(listed.sign);
  if (!lagnaSign) return undefined;
  const lagnaNum = signNumber(lagnaSign);
  if (lagnaNum == null) return undefined;
  return ((lagnaNum - 1 + (house - 1)) % 12) + 1;
}

function signForHouse(
  houses: ChartHouse[] | undefined,
  house: number,
  lagnaSign?: string | null,
): string | undefined {
  const listed = houses?.find((item) => item.number === house);
  if (listed) return listed.sign;
  const num = rashiInHouse(houses, house, lagnaSign);
  if (num == null) return undefined;
  const key = SIGN_KEYS[num - 1];
  return key ? SIGNS[key].english : undefined;
}

function SignCellLabel({
  x,
  y,
  rashiNumber,
  sign,
  system,
  emphasize = false,
}: {
  x: number;
  y: number;
  rashiNumber?: number;
  sign?: string;
  system: "vedic" | "western";
  emphasize?: boolean;
}) {
  const name = sign ? signChartLabel(sign, system) : undefined;
  return (
    <g>
      {sign ? <AstroIcon kind="sign" value={sign} size="sm" x={x - 20} y={y - 4} /> : null}
      <text
        className={emphasize ? "fill-primary font-serif" : "fill-on-surface-variant font-serif"}
        fontSize="13"
        textAnchor="middle"
        x={x + (sign ? 8 : 0)}
        y={y}
      >
        {rashiNumber}
        {name ? (
          <tspan x={x + (sign ? 8 : 0)} dy="13" fontSize="10">
            {name}
          </tspan>
        ) : null}
      </text>
    </g>
  );
}

/**
 * Label-level planet control shared by North / South / East.
 * Reusable later by WheelChart (longitude anchors) without assuming nakshatra/pada.
 */
function InteractivePlanetLabel({
  planet,
  x,
  y,
  fontSize,
  interaction,
}: {
  planet: ChartPlanet;
  x: number;
  y: number;
  fontSize: number;
  interaction: PlanetInteraction;
}) {
  const open = interaction.activeName === planet.name;
  const padW = Math.max(56, planetLine(planet).length * (fontSize * 0.55));
  const padH = fontSize + 8;

  function activateHover() {
    interaction.onHover(planet, x, y);
  }

  function toggle(event: ReactMouseEvent | ReactKeyboardEvent) {
    event.stopPropagation();
    interaction.onToggle(planet, x, y);
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-controls={open ? interaction.detailId : undefined}
      aria-label={planetDetailSummary(planet)}
      className="cursor-pointer outline-none focus-visible:opacity-90"
      onMouseEnter={activateHover}
      onMouseLeave={interaction.onLeave}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle(event);
        }
      }}
    >
      <title>{planetDetailSummary(planet)}</title>
      <rect
        className="fill-transparent"
        x={x - padW / 2}
        y={y - padH * 0.75}
        width={padW}
        height={padH}
      />
      <text
        className={open ? "fill-primary font-mono" : "fill-on-surface font-mono"}
        fontSize={fontSize}
        fontWeight="600"
        textAnchor="middle"
        x={x}
        y={y}
      >
        {planetLine(planet)}
      </text>
    </g>
  );
}

/**
 * HTML popover over the SVG. Safe for optional nakshatra/pada (Western reuse later).
 * WheelChart can adopt the same popover with longitude-based x/y — not wired yet.
 */
function PlanetDetailPopover({
  planet,
  x,
  y,
  id,
  pinned,
}: {
  planet: ChartPlanet;
  x: number;
  y: number;
  id: string;
  pinned: boolean;
}) {
  const leftPct = (x / VIEW_SIZE) * 100;
  const topPct = (y / VIEW_SIZE) * 100;
  const flipX = leftPct > 68;
  const flipY = topPct > 72;

  return (
    <div
      id={id}
      role="tooltip"
      className={`absolute z-10 w-52 rounded border border-outline-variant bg-surface-container-lowest p-3 shadow-md ${
        pinned ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        transform: `translate(${flipX ? "calc(-100% - 8px)" : "8px"}, ${
          flipY ? "calc(-100% - 8px)" : "8px"
        })`,
      }}
    >
      <p className="font-serif text-title-lg text-on-surface">
        {englishLabel("planet", planet.name)}
        {planet.retrograde ? (
          <span className="ml-1 font-mono text-label-sm text-error">R</span>
        ) : null}
      </p>
      <dl className="mt-2 space-y-1 font-mono text-label-sm text-on-surface-variant">
        <div className="flex justify-between gap-3">
          <dt>Sign</dt>
          <dd className="text-right text-on-surface">{englishLabel("sign", planet.sign)}</dd>
        </div>
        {planet.degree != null ? (
          <div className="flex justify-between gap-3">
            <dt>Degree</dt>
            <dd className="text-right text-on-surface">{formatDms(planet.degree)}</dd>
          </div>
        ) : null}
        {planet.house != null ? (
          <div className="flex justify-between gap-3">
            <dt>House</dt>
            <dd className="text-right text-on-surface">{planet.house}</dd>
          </div>
        ) : null}
        {planet.nakshatra ? (
          <div className="flex justify-between gap-3">
            <dt>Nakshatra</dt>
            <dd className="text-right text-on-surface">
              {englishLabel("nakshatra", planet.nakshatra)}
              {planet.pada != null ? ` · Pada ${planet.pada}` : ""}
            </dd>
          </div>
        ) : null}
        {planet.rashiLord ? (
          <div className="flex justify-between gap-3">
            <dt>Sign lord</dt>
            <dd className="text-right text-on-surface">{englishLabel("planet", planet.rashiLord)}</dd>
          </div>
        ) : null}
        {planet.nakshatraLord ? (
          <div className="flex justify-between gap-3">
            <dt>Nak. lord</dt>
            <dd className="text-right text-on-surface">
              {englishLabel("planet", planet.nakshatraLord)}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

function NorthChart({
  planets,
  houses,
  housesAvailable,
  lagnaSign,
  lagnaDegree,
  system,
  interaction,
}: Pick<
  ChartRendererProps,
  "planets" | "houses" | "housesAvailable" | "lagnaSign" | "lagnaDegree" | "system"
> & { interaction: PlanetInteraction }) {
  const grouped = housesAvailable ? groupByHouse(planets) : groupBySignNumber(planets);

  return (
    <svg
      className="h-full w-full select-none"
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      role="group"
      aria-label="North Indian diamond chart"
    >
      <title>North Indian diamond chart</title>
      <rect
        className="fill-surface-container-lowest stroke-on-surface"
        height="570"
        width="570"
        x="15"
        y="15"
        strokeWidth="1.8"
      />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="15" x2="585" y1="15" y2="585" />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="585" x2="15" y1="15" y2="585" />
      <polygon
        className="fill-none stroke-on-surface"
        points="300,15 585,300 300,585 15,300"
        strokeWidth="1.5"
      />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="158" x2="442" y1="158" y2="158" />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="158" x2="442" y1="442" y2="442" />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="158" x2="158" y1="158" y2="442" />
      <line className="stroke-outline-variant" strokeWidth="1.2" x1="442" x2="442" y1="158" y2="442" />
      {Array.from({ length: 12 }, (_, index) => {
        const house = index + 1;
        const number = housesAvailable ? rashiInHouse(houses, house, lagnaSign) : house;
        const sign = housesAvailable
          ? signForHouse(houses, house, lagnaSign)
          : SIGN_KEYS[house - 1]
            ? SIGNS[SIGN_KEYS[house - 1]].english
            : undefined;
        const cell = NORTH_NUMBERS[house];
        if (!cell || number == null) return null;
        return (
          <SignCellLabel
            key={`n-${house}`}
            x={cell.x}
            y={cell.y}
            rashiNumber={number}
            sign={sign}
            system={system}
          />
        );
      })}
      {housesAvailable && lagnaSign && lagnaDegree != null ? (
        <text
          className="fill-primary font-mono"
          fontSize="13"
          fontWeight="600"
          textAnchor="middle"
          x={NORTH_CELLS[1].x}
          y={NORTH_CELLS[1].y - 22}
        >
          {`Asc ${formatDms(lagnaDegree)}`}
        </text>
      ) : null}
      {Array.from(grouped.entries()).map(([house, occupants]) => {
        const cell = NORTH_CELLS[house];
        if (!cell) return null;
        return occupants.map((planet, index) => (
          <InteractivePlanetLabel
            key={`${planet.name}-${house}`}
            planet={planet}
            x={cell.x}
            y={cell.y + index * 16}
            fontSize={13}
            interaction={interaction}
          />
        ));
      })}
    </svg>
  );
}

function SouthChart({
  planets,
  lagnaSign,
  system,
  interaction,
}: Pick<ChartRendererProps, "planets" | "lagnaSign" | "system"> & {
  interaction: PlanetInteraction;
}) {
  const grouped = groupBySignNumber(planets);
  const size = VIEW_SIZE;
  const cell = size / 4;

  return (
    <svg
      className="h-full w-full select-none"
      viewBox={`0 0 ${size} ${size}`}
      role="group"
      aria-label="South Indian box chart"
    >
      <title>South Indian box chart</title>
      <rect
        className="fill-surface-container-lowest stroke-on-surface"
        height={size - 2}
        width={size - 2}
        x="1"
        y="1"
        strokeWidth="1.6"
      />
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`v-${i}`}
          className="stroke-outline-variant"
          strokeWidth="1.2"
          x1={i * cell}
          x2={i * cell}
          y1="0"
          y2={size}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`h-${i}`}
          className="stroke-outline-variant"
          strokeWidth="1.2"
          x1="0"
          x2={size}
          y1={i * cell}
          y2={i * cell}
        />
      ))}
      <rect
        className="fill-surface-container-low stroke-outline-variant"
        x={cell}
        y={cell}
        width={cell * 2}
        height={cell * 2}
      />
      {Object.entries(SOUTH_SIGN_CELL).map(([signIndex, pos]) => {
        const num = Number(signIndex);
        const occupants = grouped.get(num) ?? [];
        const cx = pos.col * cell + cell / 2;
        const cy = pos.row * cell + 22;
        const isLagna = lagnaSign != null && signNumber(lagnaSign) === num;
        const signKey = SIGN_KEYS[num - 1];
        const signName = signKey ? SIGNS[signKey].english : undefined;
        return (
          <g key={signIndex}>
            <SignCellLabel
              x={cx}
              y={cy}
              rashiNumber={num}
              sign={signName}
              system={system}
              emphasize={isLagna}
            />
            {occupants.map((planet, index) => (
              <InteractivePlanetLabel
                key={planet.name}
                planet={planet}
                x={cx}
                y={cy + 32 + index * 14}
                fontSize={12}
                interaction={interaction}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function EastChart({
  planets,
  houses,
  housesAvailable,
  lagnaSign,
  system,
  interaction,
}: Pick<ChartRendererProps, "planets" | "houses" | "housesAvailable" | "lagnaSign" | "system"> & {
  interaction: PlanetInteraction;
}) {
  const size = VIEW_SIZE;
  const cell = size / 4;
  const layout: Record<number, { col: number; row: number }> = {
    1: { col: 1, row: 0 },
    2: { col: 2, row: 0 },
    3: { col: 3, row: 0 },
    4: { col: 3, row: 1 },
    5: { col: 3, row: 2 },
    6: { col: 3, row: 3 },
    7: { col: 2, row: 3 },
    8: { col: 1, row: 3 },
    9: { col: 0, row: 3 },
    10: { col: 0, row: 2 },
    11: { col: 0, row: 1 },
    12: { col: 0, row: 0 },
  };
  const grouped = housesAvailable ? groupByHouse(planets) : groupBySignNumber(planets);

  return (
    <svg
      className="h-full w-full select-none"
      viewBox={`0 0 ${size} ${size}`}
      role="group"
      aria-label="East Indian rectangular chart"
    >
      <title>East Indian rectangular chart</title>
      <rect
        className="fill-surface-container-lowest stroke-on-surface"
        height={size - 2}
        width={size - 2}
        x="1"
        y="1"
        strokeWidth="1.6"
      />
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`v-${i}`}
          className="stroke-outline-variant"
          strokeWidth="1.2"
          x1={i * cell}
          x2={i * cell}
          y1="0"
          y2={size}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={`h-${i}`}
          className="stroke-outline-variant"
          strokeWidth="1.2"
          x1="0"
          x2={size}
          y1={i * cell}
          y2={i * cell}
        />
      ))}
      <rect
        className="fill-surface-container-low stroke-outline-variant"
        x={cell}
        y={cell}
        width={cell * 2}
        height={cell * 2}
      />
      <text
        className="fill-on-surface-variant font-serif"
        fontSize="16"
        textAnchor="middle"
        x={size / 2}
        y={size / 2}
      >
        {housesAvailable ? "D1" : "Signs"}
      </text>
      {Array.from({ length: 12 }, (_, index) => {
        const house = index + 1;
        const pos = layout[house];
        const occupants = grouped.get(house) ?? [];
        const number = housesAvailable ? rashiInHouse(houses, house, lagnaSign) : house;
        const sign = housesAvailable
          ? signForHouse(houses, house, lagnaSign)
          : SIGN_KEYS[house - 1]
            ? SIGNS[SIGN_KEYS[house - 1]].english
            : undefined;
        const cx = pos.col * cell + cell / 2;
        const cy = pos.row * cell + 22;
        return (
          <g key={house}>
            <SignCellLabel
              x={cx}
              y={cy}
              rashiNumber={number}
              sign={sign}
              system={system}
              emphasize={house === 1 && housesAvailable}
            />
            {occupants.map((planet, planetIndex) => (
              <InteractivePlanetLabel
                key={planet.name}
                planet={planet}
                x={cx}
                y={cy + 32 + planetIndex * 14}
                fontSize={12}
                interaction={interaction}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function WheelChart({
  planets,
  houses,
  housesAvailable,
  lagnaSign,
}: Pick<ChartRendererProps, "planets" | "houses" | "housesAvailable" | "lagnaSign">) {
  const cx = 300;
  const cy = 300;
  const radius = 250;

  return (
    <svg className="h-full w-full select-none" viewBox="0 0 600 600" role="img">
      <title>Western 12-sign wheel</title>
      <circle
        className="fill-surface-container-lowest stroke-on-surface"
        cx={cx}
        cy={cy}
        r={radius}
        strokeWidth="1.6"
      />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = ((index * 30 - 90) * Math.PI) / 180;
        const x = cx + radius * Math.cos(angle);
        const y = cy + radius * Math.sin(angle);
        return (
          <line
            key={index}
            className="stroke-outline-variant"
            strokeWidth="1"
            x1={cx}
            x2={x}
            y1={cy}
            y2={y}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (((index + 0.5) * 30 - 90) * Math.PI) / 180;
        const x = cx + (radius - 28) * Math.cos(angle);
        const y = cy + (radius - 28) * Math.sin(angle);
        const house = houses?.find((item) => item.number === index + 1);
        if (housesAvailable && house) {
          return (
            <AstroIcon
              key={`w-${index}`}
              kind="sign"
              value={house.sign}
              size="sm"
              x={x}
              y={y}
            />
          );
        }
        return (
          <text
            key={`w-${index}`}
            className="fill-on-surface-variant font-serif"
            fontSize="12"
            textAnchor="middle"
            x={x}
            y={y + 4}
          >
            {String(index + 1)}
          </text>
        );
      })}
      {planets.map((planet) => {
        if (planet.longitude == null) return null;
        const angle = ((planet.longitude - 90) * Math.PI) / 180;
        const x = cx + (radius - 70) * Math.cos(angle);
        const y = cy + (radius - 70) * Math.sin(angle);
        return (
          <text
            key={planet.name}
            className="fill-on-surface font-mono"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
            x={x}
            y={y}
          >
            {planet.abbrev}
          </text>
        );
      })}
      {housesAvailable && lagnaSign ? (
        <text className="fill-primary font-serif" fontSize="14" textAnchor="middle" x={cx} y={cy + 4}>
          {lagnaSign}
        </text>
      ) : null}
    </svg>
  );
}

export function ChartRenderer({
  planets,
  houses,
  style,
  housesAvailable,
  lagnaSign,
  lagnaDegree,
  system,
  caption,
}: ChartRendererProps) {
  const vedicStyle: ChartStyle = !housesAvailable && style === "north" ? "south" : style;
  const detailId = useId();
  const [hover, setHover] = useState<PlanetAnchor | null>(null);
  const [pinned, setPinned] = useState<PlanetAnchor | null>(null);
  const active = pinned ?? hover;

  useEffect(() => {
    if (!pinned) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPinned(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [pinned]);

  const interaction: PlanetInteraction = {
    activeName: active?.planet.name ?? null,
    detailId,
    onHover: (planet, x, y) => setHover({ planet, x, y }),
    onLeave: () => setHover(null),
    onToggle: (planet, x, y) => {
      setPinned((prev) =>
        prev && prev.planet.name === planet.name ? null : { planet, x, y },
      );
    },
  };

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className="relative aspect-square w-full max-w-xl"
        onClick={() => setPinned(null)}
      >
        {system === "western" ? (
          <WheelChart
            planets={planets}
            houses={houses}
            housesAvailable={housesAvailable}
            lagnaSign={lagnaSign}
          />
        ) : vedicStyle === "south" ? (
          <SouthChart
            planets={planets}
            lagnaSign={lagnaSign}
            system={system}
            interaction={interaction}
          />
        ) : vedicStyle === "east" ? (
          <EastChart
            planets={planets}
            houses={houses}
            housesAvailable={housesAvailable}
            lagnaSign={lagnaSign}
            system={system}
            interaction={interaction}
          />
        ) : (
          <NorthChart
            planets={planets}
            houses={houses}
            housesAvailable={housesAvailable}
            lagnaSign={lagnaSign}
            lagnaDegree={lagnaDegree}
            system={system}
            interaction={interaction}
          />
        )}
        {system !== "western" && active ? (
          <PlanetDetailPopover
            planet={active.planet}
            x={active.x}
            y={active.y}
            id={detailId}
            pinned={pinned != null}
          />
        ) : null}
      </div>
      {caption ? (
        <p className="mt-2 font-mono text-label-sm text-on-surface-variant">{caption}</p>
      ) : null}
    </div>
  );
}
