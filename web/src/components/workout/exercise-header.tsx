"use client";

import { Badge } from "@/components/ui/badge";
import type { WorkoutSet, WeightUnit } from "@/types";

interface ExerciseHeaderProps {
  exerciseName: string;
  muscleGroup: string;
  exerciseIndex: number;
  totalExercises: number;
  lastSessionSets: WorkoutSet[];
  weightUnit: WeightUnit;
}

function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lbs") {
    return `${Math.round(kg * 2.20462)}lbs`;
  }
  return `${kg}kg`;
}

export function ExerciseHeader({
  exerciseName,
  muscleGroup,
  exerciseIndex,
  totalExercises,
  lastSessionSets,
  weightUnit,
}: ExerciseHeaderProps) {
  const lastSummary =
    lastSessionSets.length > 0
      ? lastSessionSets
          .map((s) => `${formatWeight(s.weightKg, weightUnit)} x ${s.reps}`)
          .join(", ")
      : null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-bold">{exerciseName}</h2>
        <Badge variant="secondary">
          {exerciseIndex + 1}/{totalExercises}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">{muscleGroup}</p>
      {lastSummary && (
        <p className="mt-1 text-xs text-muted-foreground">
          Last: {lastSummary}
        </p>
      )}
    </div>
  );
}
