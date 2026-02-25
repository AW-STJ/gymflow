"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { getSetsForSession, getExerciseById } from "@/lib/db/queries";
import { Button } from "@/components/ui/button";
import type { WeightUnit, WorkoutSet, Exercise } from "@/types";
import { useEffect, useState } from "react";

const KG_TO_LBS = 2.20462;

function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === "lbs") {
    return `${Math.round(kg * KG_TO_LBS * 10) / 10}`;
  }
  return `${kg}`;
}

interface ExerciseGroup {
  exercise: Exercise;
  sets: WorkoutSet[];
}

interface SessionDetailProps {
  sessionId: number;
  isOpen: boolean;
  weightUnit: WeightUnit;
  startTime?: string;
  endTime?: string;
  onEdit?: (sessionId: number) => void;
}

export function SessionDetail({
  sessionId,
  isOpen,
  weightUnit,
  startTime,
  endTime,
  onEdit,
}: SessionDetailProps) {
  const [exerciseGroups, setExerciseGroups] = useState<ExerciseGroup[]>([]);

  const sets = useLiveQuery(
    () => (isOpen ? getSetsForSession(sessionId) : Promise.resolve([])),
    [sessionId, isOpen]
  );

  useEffect(() => {
    if (!sets || sets.length === 0) {
      setExerciseGroups([]);
      return;
    }

    async function buildGroups() {
      const exerciseIds = [...new Set(sets!.map((s) => s.exerciseId))];
      const groups: ExerciseGroup[] = [];

      for (const exerciseId of exerciseIds) {
        const exercise = await getExerciseById(exerciseId);
        if (!exercise) continue;
        groups.push({
          exercise,
          sets: sets!.filter((s) => s.exerciseId === exerciseId),
        });
      }

      setExerciseGroups(groups);
    }

    buildGroups();
  }, [sets]);

  if (!isOpen) return null;

  const duration =
    startTime && endTime
      ? Math.round(
          (new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000
        )
      : null;

  const totalVolume = sets
    ? sets.reduce((sum, s) => sum + s.weightKg * s.reps, 0)
    : 0;

  return (
    <div className="space-y-3 pt-3">
      {exerciseGroups.map((group) => (
        <div key={group.exercise.id}>
          <p className="text-sm font-medium">{group.exercise.name}</p>
          <div className="mt-1 space-y-0.5">
            {group.sets.map((set) => (
              <p key={set.id} className="text-xs text-muted-foreground">
                Set {set.setNumber}: {formatWeight(set.weightKg, weightUnit)}{" "}
                {weightUnit} x {set.reps}
              </p>
            ))}
          </div>
        </div>
      ))}

      <div className="flex items-center gap-4 border-t pt-2 text-xs text-muted-foreground">
        {duration !== null && <span>{duration} min</span>}
        <span>
          {formatWeight(totalVolume, weightUnit)} {weightUnit} total volume
        </span>
        {onEdit && (
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => onEdit(sessionId)}
          >
            Edit
          </Button>
        )}
      </div>
    </div>
  );
}
