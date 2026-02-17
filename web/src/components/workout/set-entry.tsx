"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useSettingsStore } from "@/stores/settings-store";
import type { WeightUnit } from "@/types";

interface SetEntryProps {
  setNumber: number;
  targetSets: number;
  defaultWeight: number;
  defaultReps: number;
  onLogSet: (weightKg: number, reps: number) => void;
}

const QUICK_REPS = [8, 10, 12, 15];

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

export function SetEntry({
  setNumber,
  targetSets,
  defaultWeight,
  defaultReps,
  onLogSet,
}: SetEntryProps) {
  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const weightIncrement = useSettingsStore((s) => s.weightIncrement);

  const displayIncrement =
    weightUnit === "lbs"
      ? Math.round(weightIncrement * 2.20462)
      : weightIncrement;

  const [displayWeight, setDisplayWeight] = useState(
    kgToDisplay(defaultWeight, weightUnit)
  );
  const [reps, setReps] = useState(defaultReps);
  const [isEditingWeight, setIsEditingWeight] = useState(false);

  const progressPercent = ((setNumber - 1) / targetSets) * 100;

  const handleLogSet = () => {
    const kg = displayToKg(displayWeight, weightUnit);
    onLogSet(kg, reps);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">
          Set {setNumber} of {targetSets}
        </p>
        <Progress value={progressPercent} />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Weight ({weightUnit})</label>
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon-lg"
            className="min-h-11 min-w-11"
            onClick={() =>
              setDisplayWeight((w) => Math.max(0, w - displayIncrement))
            }
            aria-label="Decrease weight"
          >
            -
          </Button>
          {isEditingWeight ? (
            <input
              type="number"
              className="h-14 w-24 rounded-md border bg-background text-center text-2xl font-bold"
              value={displayWeight}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val >= 0) setDisplayWeight(val);
              }}
              onBlur={() => setIsEditingWeight(false)}
              autoFocus
              aria-label="Weight value"
            />
          ) : (
            <button
              className="flex h-14 w-24 items-center justify-center rounded-md border bg-background text-2xl font-bold"
              onClick={() => setIsEditingWeight(true)}
              aria-label="Weight value"
            >
              {displayWeight}
            </button>
          )}
          <Button
            variant="outline"
            size="icon-lg"
            className="min-h-11 min-w-11"
            onClick={() => setDisplayWeight((w) => w + displayIncrement)}
            aria-label="Increase weight"
          >
            +
          </Button>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Reps</label>
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon-lg"
            className="min-h-11 min-w-11"
            onClick={() => setReps((r) => Math.max(1, r - 1))}
            aria-label="Decrease reps"
          >
            -
          </Button>
          <div
            className="flex h-14 w-24 items-center justify-center rounded-md border bg-background text-2xl font-bold"
            aria-label="Reps value"
          >
            {reps}
          </div>
          <Button
            variant="outline"
            size="icon-lg"
            className="min-h-11 min-w-11"
            onClick={() => setReps((r) => r + 1)}
            aria-label="Increase reps"
          >
            +
          </Button>
        </div>
        <div className="mt-3 flex justify-center gap-2">
          {QUICK_REPS.map((r) => (
            <Button
              key={r}
              variant={reps === r ? "default" : "outline"}
              size="sm"
              className="min-h-9 min-w-9"
              onClick={() => setReps(r)}
            >
              {r}
            </Button>
          ))}
        </div>
      </div>

      <Button className="h-14 w-full text-lg" onClick={handleLogSet}>
        Log Set
      </Button>
    </div>
  );
}
