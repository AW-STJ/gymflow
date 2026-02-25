"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import { SetLogTable } from "@/components/workout/set-log-table";
import type { SessionExercise, WeightUnit } from "@/types";

interface ExerciseAccordionCardProps {
  sessionExercise: SessionExercise;
  exerciseIndex: number;
  isExpanded: boolean;
  onToggle: () => void;
  onLogSet: (weightKg: number, reps: number) => void;
  onDeleteSet: (setId: number) => void;
  onUpdateSet?: (setId: number, changes: { weightKg?: number; reps?: number }) => void;
  weightUnit: WeightUnit;
  weightIncrement: number;
  isEditMode?: boolean;
}

export function ExerciseAccordionCard({
  sessionExercise,
  exerciseIndex,
  isExpanded,
  onToggle,
  onLogSet,
  onDeleteSet,
  onUpdateSet,
  weightUnit,
  weightIncrement,
  isEditMode,
}: ExerciseAccordionCardProps) {
  const { exercise, sets, targetSets } = sessionExercise;
  const setsLogged = sets.length;

  return (
    <Card>
      <Collapsible open={isExpanded} onOpenChange={onToggle}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left"
            data-testid={`accordion-trigger-${exerciseIndex}`}
          >
            {isExpanded ? (
              <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{exercise.name}</p>
              <p className="text-xs text-muted-foreground">
                {exercise.muscleGroup}
              </p>
            </div>
            <Badge variant="secondary" className="shrink-0">
              {setsLogged}/{targetSets} sets
            </Badge>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="px-4 pb-4 pt-0">
            <SetLogTable
              key={exerciseIndex}
              sets={sessionExercise.sets}
              lastSessionSets={sessionExercise.lastSessionSets}
              targetSets={targetSets}
              weightUnit={weightUnit}
              weightIncrement={weightIncrement}
              onLogSet={onLogSet}
              onDeleteSet={onDeleteSet}
              onUpdateSet={onUpdateSet}
              isEditMode={isEditMode}
            />
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
