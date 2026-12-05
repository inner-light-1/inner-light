// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useId, useRef, useState } from "react";

type FieldHintProps = {
  text: string;
};

export function FieldHint({ text }: FieldHintProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const hintId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={rootRef}
      className="relative ml-1 inline-flex"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={text}
        aria-expanded={open}
        aria-describedby={open ? hintId : undefined}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface-container font-mono text-label-sm text-secondary"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          const canHover =
            typeof window !== "undefined" &&
            window.matchMedia("(hover: hover) and (pointer: fine)").matches;
          if (canHover) return;
          setOpen((current) => !current);
        }}
      >
        ?
      </button>
      {open ? (
        <span
          id={hintId}
          role="tooltip"
          className="absolute left-0 top-full z-30 mt-1 w-56 border border-outline-variant bg-inverse-surface px-3 py-2 text-left font-sans text-body-sm font-normal normal-case tracking-normal text-inverse-on-surface"
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}
