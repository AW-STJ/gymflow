"use client";

import { Button } from "@/components/ui/button";
import type { WorkoutSet, WeightUnit } from "@/types";

interface SetListProps {
  sets: WorkoutSet[];
  weightUnit: WeightUnit;
  onDelete: (setId: number) => void;
}

function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lbs") {
    return `${Math.round(kg * 2.20462)}lbs`;
  }
  return `${kg}kg`;
}

export function SetList({ sets, weightUnit, onDelete }: SetListProps) {
  if (sets.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">
        Completed Sets
      </h3>
      {sets.map((s) => (
        <div
          key={s.id}
          className="flex items-center justify-between rounded-md border px-3 py-2"
        >
          <span className="text-sm">
            Set {s.setNumber}: {formatWeight(s.weightKg, weightUnit)} x{" "}
            {s.reps} reps
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => s.id !== undefined && onDelete(s.id)}
            aria-label={`Delete set ${s.setNumber}`}
          >
            X
          </Button>
        </div>
      ))}
    </div>
  );
}
