"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { XIcon, CheckIcon, PlusIcon, MinusIcon } from "lucide-react";
import type { WorkoutSet, WeightUnit } from "@/types";

interface SetLogTableProps {
  sets: WorkoutSet[];
  lastSessionSets: WorkoutSet[];
  targetSets: number;
  weightUnit: WeightUnit;
  weightIncrement: number;
  onLogSet: (weightKg: number, reps: number) => void;
  onDeleteSet: (setId: number) => void;
  onUpdateSet?: (setId: number, changes: { weightKg?: number; reps?: number }) => void;
  isEditMode?: boolean;
}

function kgToDisplay(kg: number, unit: WeightUnit): number {
  if (unit === "lbs") {
    return Math.round(kg * 2.20462);
  }
  return kg;
}

function displayToKg(display: number, unit: WeightUnit): number {
  if (unit === "lbs") {
    return Math.round((display / 2.20462) * 100) / 100;
  }
  return display;
}

function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lbs") {
    return `${Math.round(kg * 2.20462)}lbs`;
  }
  return `${kg}kg`;
}

export function SetLogTable({
  sets,
  lastSessionSets,
  targetSets,
  weightUnit,
  weightIncrement,
  onLogSet,
  onDeleteSet,
  onUpdateSet,
  isEditMode,
}: SetLogTableProps) {
  const displayIncrement =
    weightUnit === "lbs"
      ? Math.round(weightIncrement * 2.20462)
      : weightIncrement;

  // Row 0 is always the warm-up set
  const isWarmupRow = (i: number) => i === 0;

  // Determine pre-fill: warm-up row defaults to 0/0; work sets use last logged or last session
  const lastLoggedSet = sets.length > 0 ? sets[sets.length - 1] : null;
  const fallbackSet = lastSessionSets.length > 0 ? lastSessionSets[0] : null;

  const isWarmupActive = sets.length === 0; // active row is the warm-up
  const prefillWeightKg = isWarmupActive ? 0 : (lastLoggedSet?.weightKg ?? fallbackSet?.weightKg ?? 0);
  const prefillReps = isWarmupActive ? 0 : (lastLoggedSet?.reps ?? fallbackSet?.reps ?? 10);

  const [displayWeight, setDisplayWeight] = useState(
    kgToDisplay(prefillWeightKg, weightUnit)
  );
  const [reps, setReps] = useState(prefillReps);
  const [extraRows, setExtraRows] = useState(0);

  // Update pre-fill when a new set is logged (sets.length changes)
  const [prevSetsLength, setPrevSetsLength] = useState(sets.length);
  if (sets.length !== prevSetsLength) {
    setPrevSetsLength(sets.length);
    if (sets.length > 0) {
      const latest = sets[sets.length - 1];
      // After warm-up (first set), pre-fill from last session instead of warm-up values
      if (sets.length === 1 && latest.isWarmup && fallbackSet) {
        setDisplayWeight(kgToDisplay(fallbackSet.weightKg, weightUnit));
        setReps(fallbackSet.reps);
      } else {
        setDisplayWeight(kgToDisplay(latest.weightKg, weightUnit));
        setReps(latest.reps);
      }
    }
  }

  // +1 for warm-up row at position 0
  const rowCount = Math.max(
    targetSets + 1,
    lastSessionSets.length + 1,
    sets.length + 1
  ) + extraRows;

  const handleLog = () => {
    const kg = displayToKg(displayWeight, weightUnit);
    onLogSet(kg, reps);
  };

  const handleAddSet = () => {
    const currentMin = Math.max(targetSets + 1, lastSessionSets.length + 1, sets.length + 1);
    const currentTotal = currentMin + extraRows;
    if (sets.length >= currentTotal) {
      setExtraRows((e) => e + 1);
    }
  };

  const activeRowIndex = sets.length;

  return (
    <div className="space-y-3">
      {/* Table header */}
      <div className="grid grid-cols-[2rem_1fr_1fr_2.5rem] items-center gap-2 px-1">
        <span className="text-xs font-semibold text-muted-foreground">#</span>
        <span className="text-xs font-semibold uppercase text-muted-foreground">
          Last Session
        </span>
        <span className="text-xs font-semibold uppercase text-muted-foreground">
          This Session
        </span>
        <span />
      </div>

      {/* Rows */}
      {Array.from({ length: rowCount }, (_, i) => {
        const isWarmup = isWarmupRow(i);
        const loggedSet = sets[i];
        // Last session sets align with work rows (i >= 1), so offset by 1
        const lastSet = isWarmup ? undefined : lastSessionSets[i - 1];
        const isActiveRow = i === activeRowIndex;
        const rowLabel = isWarmup ? "W" : String(i);

        return (
          <div
            key={i}
            className={`grid grid-cols-[2rem_1fr_1fr_2.5rem] items-center gap-2 rounded-md px-1 py-1.5 ${
              isActiveRow ? "bg-accent/50" : ""
            }`}
          >
            {/* Set number */}
            <span className={`text-sm font-medium ${isWarmup ? "text-amber-500" : "text-muted-foreground"}`}>
              {rowLabel}
            </span>

            {/* Last session column */}
            <span className="text-sm text-muted-foreground">
              {lastSet
                ? `${formatWeight(lastSet.weightKg, weightUnit)} x ${lastSet.reps}`
                : isWarmup ? "Warm-up" : "--"}
            </span>

            {/* This session column */}
            {loggedSet ? (
              isEditMode && onUpdateSet && loggedSet.id !== undefined ? (
                <button
                  type="button"
                  className="text-left text-sm font-medium underline decoration-dashed underline-offset-2"
                  onClick={() => {
                    const val = prompt(
                      "Edit set (weight x reps):",
                      `${kgToDisplay(loggedSet.weightKg, weightUnit)} x ${loggedSet.reps}`
                    );
                    if (val !== null) {
                      const parts = val.split("x").map((s) => s.trim());
                      if (parts.length === 2) {
                        const w = parseFloat(parts[0]);
                        const r = parseInt(parts[1], 10);
                        if (!isNaN(w) && !isNaN(r) && w >= 0 && r >= 0) {
                          onUpdateSet(loggedSet.id!, {
                            weightKg: displayToKg(w, weightUnit),
                            reps: r,
                          });
                        }
                      }
                    }
                  }}
                  aria-label={`Edit set ${rowLabel}`}
                >
                  {formatWeight(loggedSet.weightKg, weightUnit)} x {loggedSet.reps}
                </button>
              ) : (
                <span className="text-sm font-medium">
                  {formatWeight(loggedSet.weightKg, weightUnit)} x {loggedSet.reps}
                </span>
              )
            ) : isActiveRow ? (
              <div className="flex items-center gap-1">
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() =>
                      setDisplayWeight((w) => Math.max(0, w - displayIncrement))
                    }
                    aria-label="Decrease weight"
                  >
                    <MinusIcon className="h-3 w-3" />
                  </Button>
                  <button
                    type="button"
                    className="h-7 w-12 rounded border bg-background text-center text-sm font-medium"
                    aria-label="Weight value"
                    onClick={() => {
                      const val = prompt("Weight:", String(displayWeight));
                      if (val !== null) {
                        const num = parseFloat(val);
                        if (!isNaN(num) && num >= 0) setDisplayWeight(num);
                      }
                    }}
                  >
                    {displayWeight}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() =>
                      setDisplayWeight((w) => w + displayIncrement)
                    }
                    aria-label="Increase weight"
                  >
                    <PlusIcon className="h-3 w-3" />
                  </Button>
                </div>
                <span className="text-xs text-muted-foreground">x</span>
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setReps((r) => Math.max(0, r - 1))}
                    aria-label="Decrease reps"
                  >
                    <MinusIcon className="h-3 w-3" />
                  </Button>
                  <span
                    className="flex h-7 w-8 items-center justify-center rounded border bg-background text-sm font-medium"
                    aria-label="Reps value"
                  >
                    {reps}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setReps((r) => r + 1)}
                    aria-label="Increase reps"
                  >
                    <PlusIcon className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">--</span>
            )}

            {/* Action column */}
            {loggedSet ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() =>
                  loggedSet.id !== undefined && onDeleteSet(loggedSet.id)
                }
                aria-label={`Delete set ${rowLabel}`}
              >
                <XIcon className="h-3.5 w-3.5" />
              </Button>
            ) : isActiveRow ? (
              <Button
                variant="default"
                size="icon"
                className="h-7 w-7"
                onClick={handleLog}
                aria-label="Log set"
              >
                <CheckIcon className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <span />
            )}
          </div>
        );
      })}

      {/* Add Set button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={handleAddSet}
      >
        <PlusIcon className="mr-1 h-4 w-4" />
        Add Set
      </Button>
    </div>
  );
}
