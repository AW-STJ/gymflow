"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WeightUnit } from "@/types";

interface SettingsState {
  weightUnit: WeightUnit;
  weightIncrement: number;
  autoSync: boolean;
  connectedSheetId: string | null;
  connectedSheetName: string | null;
  connectedTabName: string | null;
  programImported: boolean;

  setWeightUnit: (unit: WeightUnit) => void;
  setWeightIncrement: (increment: number) => void;
  setAutoSync: (enabled: boolean) => void;
  setConnectedSheet: (id: string, name: string) => void;
  disconnectSheet: () => void;
  setConnectedTab: (tabName: string) => void;
  setProgramImported: (imported: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      weightUnit: "kg",
      weightIncrement: 2.5,
      autoSync: true,
      connectedSheetId: null,
      connectedSheetName: null,
      connectedTabName: null,
      programImported: false,

      setWeightUnit: (unit) => set({ weightUnit: unit }),
      setWeightIncrement: (increment) => set({ weightIncrement: increment }),
      setAutoSync: (enabled) => set({ autoSync: enabled }),
      setConnectedSheet: (id, name) =>
        set({ connectedSheetId: id, connectedSheetName: name }),
      disconnectSheet: () =>
        set({
          connectedSheetId: null,
          connectedSheetName: null,
          connectedTabName: null,
          programImported: false,
        }),
      setConnectedTab: (tabName) => set({ connectedTabName: tabName }),
      setProgramImported: (imported) => set({ programImported: imported }),
    }),
    {
      name: "gym-app-settings",
    }
  )
);
