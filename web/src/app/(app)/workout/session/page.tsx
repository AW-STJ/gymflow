"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useWorkoutStore } from "@/stores/workout-store";
import { useSettingsStore } from "@/stores/settings-store";
import { Button } from "@/components/ui/button";
import { ExerciseHeader } from "@/components/workout/exercise-header";
import { SetEntry } from "@/components/workout/set-entry";
import { SetList } from "@/components/workout/set-list";
import { SessionSummary } from "@/components/workout/session-summary";
import {
  getLastSessionSets,
  saveWorkoutSet,
  completeWorkoutSession,
  deleteWorkoutSet,
} from "@/lib/db/queries";
import { syncSessionToSheets } from "@/lib/sync/session-sync";

function formatDuration(startTime: string): string {
  const start = new Date(startTime).getTime();
  const now = Date.now();
  const minutes = Math.round((now - start) / 60000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${hours}h ${remaining}m`;
}

export default function SessionPage() {
  const router = useRouter();
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const selectedDay = useWorkoutStore((s) => s.selectedDay);
  const sessionExercises = useWorkoutStore((s) => s.sessionExercises);
  const currentExerciseIndex = useWorkoutStore((s) => s.currentExerciseIndex);
  const setCurrentExerciseIndex = useWorkoutStore(
    (s) => s.setCurrentExerciseIndex
  );
  const addSetToExercise = useWorkoutStore((s) => s.addSetToExercise);
  const removeSetFromExercise = useWorkoutStore(
    (s) => s.removeSetFromExercise
  );
  const setLastSessionSets = useWorkoutStore((s) => s.setLastSessionSets);
  const reset = useWorkoutStore((s) => s.reset);

  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const autoSync = useSettingsStore((s) => s.autoSync);
  const connectedSheetId = useSettingsStore((s) => s.connectedSheetId);
  const setSyncStatus = useWorkoutStore((s) => s.setSyncStatus);

  const [showSummary, setShowSummary] = useState(false);
  const [lastSetsLoaded, setLastSetsLoaded] = useState(false);

  // Redirect if no active session
  useEffect(() => {
    if (!activeSession) {
      router.replace("/workout");
    }
  }, [activeSession, router]);

  // Load last session sets for each exercise
  useEffect(() => {
    if (!activeSession || lastSetsLoaded || sessionExercises.length === 0) return;

    async function loadLastSets() {
      for (let i = 0; i < sessionExercises.length; i++) {
        const exerciseId = sessionExercises[i].exercise.id;
        if (exerciseId !== undefined) {
          const lastSets = await getLastSessionSets(
            exerciseId,
            activeSession!.programId
          );
          setLastSessionSets(i, lastSets);
        }
      }
      setLastSetsLoaded(true);
    }

    loadLastSets();
  }, [activeSession, sessionExercises.length, lastSetsLoaded, setLastSessionSets]);

  const currentExercise = sessionExercises[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex >= sessionExercises.length - 1;

  const getDefaultWeight = useCallback((): number => {
    if (!currentExercise) return 0;
    const currentSetNumber = currentExercise.sets.length;
    const lastSets = currentExercise.lastSessionSets;
    if (lastSets.length === 0) return 0;
    const idx = Math.min(currentSetNumber, lastSets.length - 1);
    return lastSets[idx].weightKg;
  }, [currentExercise]);

  const getDefaultReps = useCallback((): number => {
    if (!currentExercise) return 10;
    const currentSetNumber = currentExercise.sets.length;
    const lastSets = currentExercise.lastSessionSets;
    if (lastSets.length === 0) return 10;
    const idx = Math.min(currentSetNumber, lastSets.length - 1);
    return lastSets[idx].reps;
  }, [currentExercise]);

  const handleLogSet = useCallback(
    async (weightKg: number, reps: number) => {
      if (!activeSession?.id || !currentExercise) return;

      const setNumber = currentExercise.sets.length + 1;
      const saved = await saveWorkoutSet({
        workoutSessionId: activeSession.id,
        exerciseId: currentExercise.exercise.id!,
        setNumber,
        weightKg,
        reps,
        timestamp: new Date().toISOString(),
        syncedToSheets: false,
      });

      addSetToExercise(currentExerciseIndex, saved);
    },
    [activeSession, currentExercise, currentExerciseIndex, addSetToExercise]
  );

  const handleDeleteSet = useCallback(
    async (setId: number) => {
      await deleteWorkoutSet(setId);
      removeSetFromExercise(currentExerciseIndex, setId);
    },
    [currentExerciseIndex, removeSetFromExercise]
  );

  const handleNextExercise = useCallback(() => {
    if (isLastExercise) {
      setShowSummary(true);
    } else {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    }
  }, [isLastExercise, currentExerciseIndex, setCurrentExerciseIndex]);

  const handleFinishSession = useCallback(() => {
    setShowSummary(true);
  }, []);

  const handleDone = useCallback(async () => {
    if (activeSession?.id) {
      await completeWorkoutSession(activeSession.id);

      // Fire-and-forget sync if auto-sync is enabled
      if (autoSync && connectedSheetId && navigator.onLine) {
        setSyncStatus("syncing");
        syncSessionToSheets(
          activeSession.id,
          connectedSheetId,
          selectedDay?.dayName ?? "Workout",
          sessionExercises,
          weightUnit
        ).then((result) => {
          setSyncStatus(result.success ? "synced" : "failed");
        });
      }
    }
    reset();
    router.push("/");
  }, [activeSession, reset, router, autoSync, connectedSheetId, setSyncStatus, selectedDay, sessionExercises, weightUnit]);

  const duration = useMemo(() => {
    if (!activeSession?.startTime) return "0 min";
    return formatDuration(activeSession.startTime);
  }, [activeSession?.startTime]);

  if (!activeSession) return null;

  if (showSummary) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <SessionSummary
          sessionExercises={sessionExercises}
          weightUnit={weightUnit}
          duration={duration}
          onDone={handleDone}
        />
      </div>
    );
  }

  if (!currentExercise) return null;

  const allTargetSetsDone =
    currentExercise.sets.length >= currentExercise.programExercise.targetSets;

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-2">
        <h1 className="text-lg font-semibold text-muted-foreground">
          {selectedDay?.dayName ?? "Workout"}
        </h1>
      </header>

      <ExerciseHeader
        exerciseName={currentExercise.exercise.name}
        muscleGroup={currentExercise.exercise.muscleGroup}
        exerciseIndex={currentExerciseIndex}
        totalExercises={sessionExercises.length}
        lastSessionSets={currentExercise.lastSessionSets}
        weightUnit={weightUnit}
      />

      <div className="space-y-6">
        <SetList
          sets={currentExercise.sets}
          weightUnit={weightUnit}
          onDelete={handleDeleteSet}
        />

        {!allTargetSetsDone && (
          <SetEntry
            setNumber={currentExercise.sets.length + 1}
            targetSets={currentExercise.programExercise.targetSets}
            defaultWeight={getDefaultWeight()}
            defaultReps={getDefaultReps()}
            onLogSet={handleLogSet}
          />
        )}

        {allTargetSetsDone && (
          <Button
            className="h-14 w-full text-lg"
            onClick={handleNextExercise}
          >
            {isLastExercise ? "Finish Workout" : "Next Exercise"}
          </Button>
        )}

        {!allTargetSetsDone && (
          <Button
            variant="outline"
            className="w-full"
            onClick={handleFinishSession}
          >
            Finish Early
          </Button>
        )}
      </div>
    </div>
  );
}
