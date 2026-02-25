"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ExerciseSelector } from "@/components/workout/exercise-selector";
import type { Exercise, SessionExercise } from "@/types";
import type { DayExercise } from "@/lib/db/queries";

interface AddExerciseSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddExercises: (exercises: SessionExercise[]) => void;
  existingExerciseIds: Set<number>;
  dayExercises?: DayExercise[];
}

export function AddExerciseSheet({
  open,
  onOpenChange,
  onAddExercises,
  existingExerciseIds,
  dayExercises = [],
}: AddExerciseSheetProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);

  // Filter out exercises already in the session
  const filteredDayExercises = dayExercises.filter(
    (de) => de.exercise.id !== undefined && !existingExerciseIds.has(de.exercise.id)
  );

  const handleToggle = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    const sessionExercises: SessionExercise[] = [];

    // From program day exercises
    for (const de of filteredDayExercises) {
      if (de.exercise.id !== undefined && selectedIds.includes(de.exercise.id)) {
        sessionExercises.push({
          exercise: de.exercise,
          programExercise: de.programExercise,
          targetSets: de.programExercise.targetSets,
          sets: [],
          lastSessionSets: [],
        });
      }
    }

    // From custom/searched exercises
    for (const exercise of customExercises) {
      if (exercise.id !== undefined && selectedIds.includes(exercise.id)) {
        sessionExercises.push({
          exercise,
          targetSets: 3,
          sets: [],
          lastSessionSets: [],
        });
      }
    }

    onAddExercises(sessionExercises);
    setSelectedIds([]);
    setCustomExercises([]);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80dvh]">
        <SheetHeader>
          <SheetTitle>Add Exercise</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto py-4">
          <ExerciseSelector
            exercises={filteredDayExercises}
            selectedIds={selectedIds}
            onToggle={handleToggle}
            onContinue={handleContinue}
            customExercises={customExercises}
            onCustomExercisesChange={setCustomExercises}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
