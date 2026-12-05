// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useRef, useState } from "react";

import { useSavedStore } from "@/features/profile/hooks/useSavedStore";
import type { SavedPerson } from "@/features/profile/lib/schema";

type NameAutocompleteProps = {
  id: string;
  value: string;
  className: string;
  disabled?: boolean;
  placeholder?: string;
  required?: boolean;
  onChangeName: (name: string) => void;
  onSelectPerson: (person: SavedPerson) => void;
};

export function NameAutocomplete({
  id,
  value,
  className,
  disabled,
  placeholder,
  required,
  onChangeName,
  onSelectPerson,
}: NameAutocompleteProps) {
  const { people } = useSavedStore();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const query = value.trim().toLowerCase();
  const matches = people
    .filter((person) => {
      const name = person.name.trim().toLowerCase();
      if (!query) return true;
      return name.includes(query);
    })
    .slice(0, 8);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <input
        id={id}
        value={value}
        disabled={disabled}
        required={required}
        autoComplete="off"
        placeholder={placeholder}
        className={className}
        onChange={(event) => {
          onChangeName(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {open && matches.length > 0 ? (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded border border-outline-variant bg-surface-container-lowest">
          {matches.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                className="w-full px-3 py-2.5 text-left text-body-md text-on-surface hover:bg-surface-container-low"
                onClick={() => {
                  onSelectPerson(person);
                  setOpen(false);
                }}
              >
                {person.name.trim() || "Unnamed"}
                <span className="block font-mono text-label-sm text-on-surface-variant">
                  {person.birth_date}
                  {person.place.city ? ` · ${person.place.city}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
