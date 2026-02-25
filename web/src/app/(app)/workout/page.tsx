"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { useWorkoutStore } from "@/stores/workout-store";
import {
  getActiveProgram,
  getTrainingDaysForProgram,
  getExercisesForDay,
  getActiveSession,
  suggestNextDay,
  createWorkoutSession,
} from "@/lib/db/queries";
import { db } from "@/lib/db";
import { NoProgramPrompt } from "@/components/workout/no-program-prompt";
import { ResumePrompt } from "@/components/workout/resume-prompt";
import { DaySelector } from "@/components/workout/day-selector";
import { ExerciseSelector } from "@/components/workout/exercise-selector";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { TrainingDay, Exercise } from "@/types";

export default function WorkoutPage() {
  const router = useRouter();
  const {
    selectedDay,
    selectedExerciseIds,
    setSelectedDay,
    setActiveSession,
    setSessionExercises,
    setSelectedExerciseIds,
    setExpandedExerciseIndex,
    toggleExerciseId,
    reset,
  } = useWorkoutStore();

  const [autoPickDone, setAutoPickDone] = useState(false);
  const [daySheetOpen, setDaySheetOpen] = useState(false);
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);

  const activeProgram = useLiveQuery(() => getActiveProgram());
  const activeSession = useLiveQuery(() => getActiveSession());

  const trainingDays = useLiveQuery(
    () =>
      activeProgram?.id
        ? getTrainingDaysForProgram(activeProgram.id)
        : Promise.resolve([]),
    [activeProgram?.id]
  );

  const suggestedDay = useLiveQuery(
    () =>
      activeProgram?.id && trainingDays && trainingDays.length > 0
        ? suggestNextDay(activeProgram.id, trainingDays)
        : Promise.resolve(null),
    [activeProgram?.id, trainingDays]
  );

  // Auto-pick the suggested day on mount
  useEffect(() => {
    if (autoPickDone || !suggestedDay || selectedDay) return;
    setSelectedDay(suggestedDay);
    setSelectedExerciseIds([]);
    setAutoPickDone(true);
  }, [suggestedDay, autoPickDone, selectedDay, setSelectedDay, setSelectedExerciseIds]);

  const dayExercises = useLiveQuery(
    () =>
      selectedDay?.id
        ? getExercisesForDay(selectedDay.id)
        : Promise.resolve([]),
    [selectedDay?.id]
  );

  const handleChangeDay = (day: TrainingDay) => {
    setSelectedDay(day);
    setSelectedExerciseIds([]);
    setCustomExercises([]);
    setDaySheetOpen(false);
  };

  const handleContinue = async () => {
    if (!activeProgram?.id || !selectedDay?.id || !dayExercises) return;

    const session = await createWorkoutSession(
      activeProgram.id,
      selectedDay.id
    );

    // Build SessionExercise objects from program exercises
    const programSessionExercises = dayExercises
      .filter((de) => selectedExerciseIds.includes(de.exercise.id!))
      .map((de) => ({
        exercise: de.exercise,
        programExercise: de.programExercise,
        targetSets: de.programExercise.targetSets,
        sets: [],
        lastSessionSets: [],
      }));

    // Build SessionExercise objects from custom exercises
    const customSessionExercises = customExercises
      .filter((e) => selectedExerciseIds.includes(e.id!))
      .map((exercise) => ({
        exercise,
        targetSets: 3,
        sets: [],
        lastSessionSets: [],
      }));

    setActiveSession(session);
    setSessionExercises([...programSessionExercises, ...customSessionExercises]);
    setExpandedExerciseIndex(0);
    router.push("/workout/session");
  };

  const handleResume = () => {
    if (activeSession) {
      setActiveSession(activeSession);
    }
    router.push("/workout/session");
  };

  const handleDiscard = async () => {
    if (activeSession?.id) {
      await db.workoutSessions.update(activeSession.id, {
        isCompleted: true,
      });
    }
    reset();
  };

  // Loading state
  if (activeProgram === undefined) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Start Workout</h1>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </header>
      </div>
    );
  }

  // No program imported
  if (!activeProgram) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Start Workout</h1>
          <p className="text-sm text-muted-foreground">
            Select your training day
          </p>
        </header>
        <NoProgramPrompt />
      </div>
    );
  }

  // Active session — show resume prompt
  if (activeSession) {
    const dayName =
      trainingDays?.find((d) => d.id === activeSession.trainingDayId)
        ?.dayName ?? "Workout";
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold">Start Workout</h1>
        </header>
        <ResumePrompt
          session={activeSession}
          dayName={dayName}
          onResume={handleResume}
          onDiscard={handleDiscard}
        />
      </div>
    );
  }

  // Exercise selection (auto-day already picked)
  if (selectedDay && dayExercises) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <header className="mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">{selectedDay.dayName}</h1>
            <Sheet open={daySheetOpen} onOpenChange={setDaySheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                  Change
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom">
                <SheetHeader>
                  <SheetTitle>Select Training Day</SheetTitle>
                </SheetHeader>
                <div className="py-4">
                  <DaySelector
                    trainingDays={trainingDays ?? []}
                    suggestedDayId={suggestedDay?.id ?? null}
                    onSelectDay={handleChangeDay}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <p className="text-sm text-muted-foreground">
            Select exercises for this session
          </p>
        </header>
        <ExerciseSelector
          exercises={dayExercises}
          selectedIds={selectedExerciseIds}
          onToggle={toggleExerciseId}
          onContinue={handleContinue}
          customExercises={customExercises}
          onCustomExercisesChange={setCustomExercises}
        />
      </div>
    );
  }

  // Waiting for auto-pick
  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Start Workout</h1>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </header>
    </div>
  );
}
