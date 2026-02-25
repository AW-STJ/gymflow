"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useWorkoutStore } from "@/stores/workout-store";
import { useSettingsStore } from "@/stores/settings-store";
import { Button } from "@/components/ui/button";
import { ExerciseAccordionCard } from "@/components/workout/exercise-accordion-card";
import { AddExerciseSheet } from "@/components/workout/add-exercise-sheet";
import { SessionSummary } from "@/components/workout/session-summary";
import {
  getLastSessionSets,
  saveWorkoutSet,
  completeWorkoutSession,
  deleteWorkoutSet,
  updateWorkoutSet,
  getExercisesForDay,
} from "@/lib/db/queries";
import { syncSessionToSheets } from "@/lib/sync/session-sync";
import { PlusIcon } from "lucide-react";
import type { SessionExercise } from "@/types";
import type { DayExercise } from "@/lib/db/queries";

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
  const expandedExerciseIndex = useWorkoutStore(
    (s) => s.expandedExerciseIndex
  );
  const setExpandedExerciseIndex = useWorkoutStore(
    (s) => s.setExpandedExerciseIndex
  );
  const addSetToExercise = useWorkoutStore((s) => s.addSetToExercise);
  const removeSetFromExercise = useWorkoutStore(
    (s) => s.removeSetFromExercise
  );
  const updateSetInExercise = useWorkoutStore((s) => s.updateSetInExercise);
  const setLastSessionSets = useWorkoutStore((s) => s.setLastSessionSets);
  const addExerciseToSession = useWorkoutStore(
    (s) => s.addExerciseToSession
  );
  const isEditMode = useWorkoutStore((s) => s.isEditMode);
  const reset = useWorkoutStore((s) => s.reset);

  const weightUnit = useSettingsStore((s) => s.weightUnit);
  const weightIncrement = useSettingsStore((s) => s.weightIncrement);
  const autoSync = useSettingsStore((s) => s.autoSync);
  const connectedSheetId = useSettingsStore((s) => s.connectedSheetId);
  const setSyncStatus = useWorkoutStore((s) => s.setSyncStatus);

  const [showSummary, setShowSummary] = useState(false);
  const [lastSetsLoaded, setLastSetsLoaded] = useState(false);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [dayExercises, setDayExercises] = useState<DayExercise[]>([]);

  // Redirect if no active session
  useEffect(() => {
    if (!activeSession) {
      router.replace("/workout");
    }
  }, [activeSession, router]);

  // Load day exercises for Add Exercise sheet
  useEffect(() => {
    if (!selectedDay?.id) return;
    getExercisesForDay(selectedDay.id).then(setDayExercises);
  }, [selectedDay?.id]);

  // Load last session sets for each exercise
  useEffect(() => {
    if (!activeSession || lastSetsLoaded || sessionExercises.length === 0)
      return;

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
  }, [
    activeSession,
    sessionExercises.length,
    lastSetsLoaded,
    setLastSessionSets,
  ]);

  const handleLogSet = useCallback(
    (exerciseIndex: number) => async (weightKg: number, reps: number) => {
      const se = sessionExercises[exerciseIndex];
      if (!activeSession?.id || !se) return;

      const setNumber = se.sets.length + 1;
      const isWarmup = setNumber === 1;
      const saved = await saveWorkoutSet({
        workoutSessionId: activeSession.id,
        exerciseId: se.exercise.id!,
        setNumber,
        weightKg,
        reps,
        isWarmup,
        timestamp: new Date().toISOString(),
        syncedToSheets: false,
      });

      addSetToExercise(exerciseIndex, saved);
    },
    [activeSession, sessionExercises, addSetToExercise]
  );

  const handleDeleteSet = useCallback(
    (exerciseIndex: number) => async (setId: number) => {
      await deleteWorkoutSet(setId);
      removeSetFromExercise(exerciseIndex, setId);
    },
    [removeSetFromExercise]
  );

  const handleUpdateSet = useCallback(
    (exerciseIndex: number) =>
      async (setId: number, changes: { weightKg?: number; reps?: number }) => {
        await updateWorkoutSet(setId, changes);
        updateSetInExercise(exerciseIndex, setId, changes);
      },
    [updateSetInExercise]
  );

  const handleToggleExercise = useCallback(
    (index: number) => {
      setExpandedExerciseIndex(
        expandedExerciseIndex === index ? null : index
      );
    },
    [expandedExerciseIndex, setExpandedExerciseIndex]
  );

  const handleAddExercises = useCallback(
    (newExercises: SessionExercise[]) => {
      for (const se of newExercises) {
        addExerciseToSession(se);
      }
    },
    [addExerciseToSession]
  );

  const handleFinishWorkout = useCallback(() => {
    setShowSummary(true);
  }, []);

  const handleEditFromSummary = useCallback(
    (exerciseIndex: number) => {
      setShowSummary(false);
      setExpandedExerciseIndex(exerciseIndex);
    },
    [setExpandedExerciseIndex]
  );

  const handleDone = useCallback(async () => {
    if (activeSession?.id) {
      if (isEditMode) {
        // Edit mode: session already completed, just exit
        reset();
        router.push("/history");
        return;
      }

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
  }, [
    activeSession,
    isEditMode,
    reset,
    router,
    autoSync,
    connectedSheetId,
    setSyncStatus,
    selectedDay,
    sessionExercises,
    weightUnit,
  ]);

  const handleBackToHub = useCallback(() => {
    setShowSummary(false);
  }, []);

  const duration = useMemo(() => {
    if (!activeSession?.startTime) return "0 min";
    return formatDuration(activeSession.startTime);
  }, [activeSession?.startTime]);

  const hasAnySets = sessionExercises.some((se) => se.sets.length > 0);

  const existingExerciseIds = useMemo(
    () =>
      new Set(
        sessionExercises
          .map((se) => se.exercise.id)
          .filter((id): id is number => id !== undefined)
      ),
    [sessionExercises]
  );

  if (!activeSession) return null;

  if (showSummary) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <SessionSummary
          sessionExercises={sessionExercises}
          weightUnit={weightUnit}
          duration={duration}
          onDone={handleDone}
          onLogMore={handleBackToHub}
          onEditExercise={handleEditFromSummary}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-24">
      <header className="mb-4">
        <h1 className="text-lg font-semibold">
          {isEditMode ? "Edit Session" : (selectedDay?.dayName ?? "Workout")}
        </h1>
        {!isEditMode && (
          <p className="text-sm text-muted-foreground">{duration}</p>
        )}
      </header>

      <div className="space-y-3">
        {sessionExercises.map((se, index) => (
          <ExerciseAccordionCard
            key={`${se.exercise.id}-${index}`}
            sessionExercise={se}
            exerciseIndex={index}
            isExpanded={expandedExerciseIndex === index}
            onToggle={() => handleToggleExercise(index)}
            onLogSet={handleLogSet(index)}
            onDeleteSet={handleDeleteSet(index)}
            onUpdateSet={isEditMode ? handleUpdateSet(index) : undefined}
            weightUnit={weightUnit}
            weightIncrement={weightIncrement}
            isEditMode={isEditMode}
          />
        ))}
      </div>

      <div className="mt-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setAddSheetOpen(true)}
        >
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Exercise
        </Button>
      </div>

      {hasAnySets && (
        <div className="mt-4">
          <Button
            className="h-14 w-full text-lg"
            onClick={handleFinishWorkout}
          >
            {isEditMode ? "Save Changes" : "Finish Workout"}
          </Button>
        </div>
      )}

      <AddExerciseSheet
        open={addSheetOpen}
        onOpenChange={setAddSheetOpen}
        onAddExercises={handleAddExercises}
        existingExerciseIds={existingExerciseIds}
        dayExercises={dayExercises}
      />
    </div>
  );
}
