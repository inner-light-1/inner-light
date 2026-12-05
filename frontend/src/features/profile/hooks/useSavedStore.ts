// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback, useEffect, useState } from "react";

import { EMPTY_SAVED_STORE, SAVED_STORE_KEY, type SavedPerson, type SavedPlace, type SavedStore } from "@/features/profile/lib/schema";
import {
  readSavedStore,
  rememberPlaceInStore,
  removePersonFromStore,
  setActivePersonInStore,
  upsertPersonInStore,
  writeSavedStore,
} from "@/features/profile/lib/store";

let memory: SavedStore | null = null;
const listeners = new Set<(store: SavedStore) => void>();

function currentStore(): SavedStore {
  if (memory == null) memory = readSavedStore();
  return memory;
}

function commit(next: SavedStore): SavedStore {
  memory = next;
  writeSavedStore(next);
  listeners.forEach((listener) => listener(next));
  return next;
}

export function useSavedStore() {
  const [store, setStore] = useState<SavedStore>(EMPTY_SAVED_STORE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = currentStore();
    setStore(next);
    setReady(true);
    const onStore = (value: SavedStore) => setStore(value);
    listeners.add(onStore);
    function onStorage(event: StorageEvent) {
      if (event.key !== null && event.key !== SAVED_STORE_KEY) return;
      memory = readSavedStore();
      setStore(memory);
    }
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(onStore);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const upsertPerson = useCallback(
    (
      draft: Omit<SavedPerson, "id" | "updated_at"> & { id?: string },
      options?: { fillOnly?: boolean },
    ) => {
      const result = upsertPersonInStore(currentStore(), draft, options);
      commit(result.store);
      return result.person;
    },
    [],
  );

  const removePerson = useCallback((id: string) => {
    commit(removePersonFromStore(currentStore(), id));
  }, []);

  const setActivePersonId = useCallback((id: string | null) => {
    commit(setActivePersonInStore(currentStore(), id));
  }, []);

  const rememberPlace = useCallback((place: SavedPlace) => {
    commit(rememberPlaceInStore(currentStore(), place));
  }, []);

  return {
    ready,
    people: store.people,
    places: store.places,
    activePersonId: store.activePersonId,
    upsertPerson,
    removePerson,
    setActivePersonId,
    rememberPlace,
  };
}
