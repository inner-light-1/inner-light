// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useCallback } from "react";

import type { BirthFormValue } from "@/features/chart/components/BirthDetailsFields";
import { useSavedStore } from "@/features/profile/hooks/useSavedStore";
import {
  canSaveBirthPerson,
  canSaveNumerologyPerson,
  personFromBirthForm,
  personFromNumerology,
} from "@/features/profile/lib/mapping";

export function useSaveCalculatedPerson() {
  const { upsertPerson } = useSavedStore();

  const saveBirth = useCallback(
    (form: BirthFormValue) => {
      if (!canSaveBirthPerson(form)) return;
      upsertPerson(personFromBirthForm(form));
    },
    [upsertPerson],
  );

  const saveNumerology = useCallback(
    (form: { fullName: string; birthDate: string }) => {
      if (!canSaveNumerologyPerson(form)) return;
      upsertPerson(personFromNumerology(form), { fillOnly: true });
    },
    [upsertPerson],
  );

  return { saveBirth, saveNumerology };
}
