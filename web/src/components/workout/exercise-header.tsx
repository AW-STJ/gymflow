"use client";

import { Badge } from "@/components/ui/badge";

interface ExerciseHeaderProps {
  exerciseName: string;
  muscleGroup: string;
  exerciseIndex: number;
  totalExercises: number;
}

export function ExerciseHeader({
  exerciseName,
  muscleGroup,
  exerciseIndex,
  totalExercises,
}: ExerciseHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-bold">{exerciseName}</h2>
        <Badge variant="secondary">
          {exerciseIndex + 1}/{totalExercises}
        </Badge>
      </div>
      <p className="text-sm text-muted-foreground">{muscleGroup}</p>
    </div>
  );
}
