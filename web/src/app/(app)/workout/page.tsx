"use client";

import { useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ChevronLeftIcon } from "lucide-react";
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
import type { TrainingDay } from "@/types";

export default function WorkoutPage() {
  const router = useRouter();
  const {
    workoutFlowStep,
    selectedDay,
    selectedExerciseIds,
    setSelectedDay,
    setWorkoutFlowStep,
    setActiveSession,
    setSessionExercises,
    setSelectedExerciseIds,
    toggleExerciseId,
    reset,
  } = useWorkoutStore();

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

  const dayExercises = useLiveQuery(
    () =>
      selectedDay?.id
        ? getExercisesForDay(selectedDay.id)
        : Promise.resolve([]),
    [selectedDay?.id]
  );

  const handleSelectDay = (day: TrainingDay) => {
    setSelectedDay(day);
    setSelectedExerciseIds([]);
    setWorkoutFlowStep("exercises");
  };

  const handleBack = () => {
    setWorkoutFlowStep("day");
    setSelectedDay(null);
    setSelectedExerciseIds([]);
  };

  const handleContinue = async () => {
    if (!activeProgram?.id || !selectedDay?.id || !dayExercises) return;

    const session = await createWorkoutSession(
      activeProgram.id,
      selectedDay.id
    );

    const selectedExercises = dayExercises
      .filter((de) => selectedExerciseIds.includes(de.programExercise.id!))
      .map((de) => ({
        exercise: de.exercise,
        programExercise: de.programExercise,
        sets: [],
        lastSessionSets: [],
      }));

    setActiveSession(session);
    setSessionExercises(selectedExercises);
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
          <p className="text-sm text-muted-foreground">
            Select your training day
          </p>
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

  // Exercise selection step
  if (workoutFlowStep === "exercises" && selectedDay && dayExercises) {
    return (
      <div className="mx-auto max-w-lg px-4 pt-6">
        <header className="mb-6">
          <button
            type="button"
            onClick={handleBack}
            className="mb-2 flex items-center gap-1 text-sm text-muted-foreground"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Back
          </button>
          <h1 className="text-2xl font-bold">{selectedDay.dayName}</h1>
          <p className="text-sm text-muted-foreground">
            Select 2 exercises for this gym visit
          </p>
        </header>
        <ExerciseSelector
          exercises={dayExercises}
          selectedIds={selectedExerciseIds}
          onToggle={toggleExerciseId}
          onContinue={handleContinue}
          maxSelection={2}
        />
      </div>
    );
  }

  // Day selection (default)
  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Start Workout</h1>
        <p className="text-sm text-muted-foreground">
          Select your training day
        </p>
      </header>
      <DaySelector
        trainingDays={trainingDays ?? []}
        suggestedDayId={suggestedDay?.id ?? null}
        onSelectDay={handleSelectDay}
      />
    </div>
  );
}
