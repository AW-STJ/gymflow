"use client";

import { CheckCircle2Icon, CircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DayExercise } from "@/lib/db/queries";

interface ExerciseSelectorProps {
  exercises: DayExercise[];
  selectedIds: number[];
  onToggle: (programExerciseId: number) => void;
  onContinue: () => void;
  maxSelection?: number;
}

export function ExerciseSelector({
  exercises,
  selectedIds,
  onToggle,
  onContinue,
  maxSelection = 2,
}: ExerciseSelectorProps) {
  const atMax = selectedIds.length >= maxSelection;

  // Group exercises by muscle group
  const grouped: Record<string, DayExercise[]> = {};
  for (const de of exercises) {
    const group = de.exercise.muscleGroup;
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push(de);
  }

  return (
    <div className="pb-24">
      <div className="space-y-4">
        {Object.entries(grouped).map(([muscleGroup, items]) => (
          <div key={muscleGroup} className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {muscleGroup}
            </p>
            {items.map((de) => {
              const peId = de.programExercise.id!;
              const isSelected = selectedIds.includes(peId);
              const isDisabled = atMax && !isSelected;

              return (
                <button
                  key={peId}
                  type="button"
                  onClick={() => {
                    if (!isDisabled) onToggle(peId);
                  }}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : isDisabled
                        ? "opacity-40"
                        : "hover:bg-muted"
                  }`}
                  aria-disabled={isDisabled}
                >
                  {isSelected ? (
                    <CheckCircle2Icon className="h-5 w-5 shrink-0 text-primary" />
                  ) : (
                    <CircleIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {de.exercise.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {de.programExercise.targetSets} sets
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-16 border-t bg-background px-4 py-3">
        <div className="mx-auto max-w-lg">
          <p className="mb-2 text-center text-sm text-muted-foreground">
            Selected: {selectedIds.length}/{maxSelection}
          </p>
          <Button
            className="w-full"
            size="lg"
            disabled={selectedIds.length !== maxSelection}
            onClick={onContinue}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
