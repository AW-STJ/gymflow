"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SessionExercise, WeightUnit } from "@/types";

interface SessionSummaryProps {
  sessionExercises: SessionExercise[];
  weightUnit: WeightUnit;
  duration: string;
  onDone: () => void;
  onLogMore?: () => void;
  onEditExercise?: (exerciseIndex: number) => void;
}

function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lbs") {
    return `${Math.round(kg * 2.20462)}lbs`;
  }
  return `${kg}kg`;
}

export function SessionSummary({
  sessionExercises,
  weightUnit,
  duration,
  onDone,
  onLogMore,
  onEditExercise,
}: SessionSummaryProps) {
  let totalVolume = 0;
  let totalSets = 0;

  const exerciseSummaries = sessionExercises.map((se, index) => {
    const volume = se.sets.reduce(
      (sum, s) => sum + s.weightKg * s.reps,
      0
    );
    totalVolume += volume;
    totalSets += se.sets.length;
    return {
      name: se.exercise.name,
      setCount: se.sets.length,
      volume,
      index,
    };
  });

  return (
    <div className="space-y-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold">Workout Complete</h1>
        <p className="text-sm text-muted-foreground">{duration}</p>
      </header>

      {exerciseSummaries.map((ex) => (
        <Card
          key={ex.name}
          className={onEditExercise ? "cursor-pointer active:bg-accent/50" : ""}
          onClick={() => onEditExercise?.(ex.index)}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ex.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{ex.setCount} sets</span>
              <span>Volume: {formatWeight(ex.volume, weightUnit)}</span>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between text-sm font-medium">
            <span>Total: {totalSets} sets</span>
            <span>Volume: {formatWeight(totalVolume, weightUnit)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {onLogMore && (
          <Button
            variant="outline"
            className="h-14 w-full text-lg"
            onClick={onLogMore}
          >
            Log More Exercises
          </Button>
        )}
        <Button className="h-14 w-full text-lg" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}
