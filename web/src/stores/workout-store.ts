"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  TrainingDay,
  WorkoutSession,
  WorkoutSet,
  SessionExercise,
  SyncStatus,
} from "@/types";

type WorkoutFlowStep = "day" | "exercises";

interface WorkoutState {
  // Active session
  activeSession: WorkoutSession | null;
  selectedDay: TrainingDay | null;
  sessionExercises: SessionExercise[];
  selectedExerciseIds: number[];
  currentExerciseIndex: number;
  workoutFlowStep: WorkoutFlowStep;

  // Sync
  syncStatus: SyncStatus;

  // Actions
  setActiveSession: (session: WorkoutSession | null) => void;
  setSelectedDay: (day: TrainingDay | null) => void;
  setSessionExercises: (exercises: SessionExercise[]) => void;
  setSelectedExerciseIds: (ids: number[]) => void;
  toggleExerciseId: (id: number) => void;
  setCurrentExerciseIndex: (index: number) => void;
  setWorkoutFlowStep: (step: WorkoutFlowStep) => void;
  addSetToExercise: (exerciseIndex: number, set: WorkoutSet) => void;
  removeSetFromExercise: (exerciseIndex: number, setId: number) => void;
  setLastSessionSets: (exerciseIndex: number, sets: WorkoutSet[]) => void;
  setSyncStatus: (status: SyncStatus) => void;
  reset: () => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      activeSession: null,
      selectedDay: null,
      sessionExercises: [],
      selectedExerciseIds: [],
      currentExerciseIndex: 0,
      workoutFlowStep: "day" as WorkoutFlowStep,
      syncStatus: "synced" as SyncStatus,

      setActiveSession: (session) => set({ activeSession: session }),
      setSelectedDay: (day) => set({ selectedDay: day }),
      setSessionExercises: (exercises) =>
        set({ sessionExercises: exercises }),
      setSelectedExerciseIds: (ids) => set({ selectedExerciseIds: ids }),
      toggleExerciseId: (id) => {
        const current = get().selectedExerciseIds;
        if (current.includes(id)) {
          set({ selectedExerciseIds: current.filter((x) => x !== id) });
        } else {
          set({ selectedExerciseIds: [...current, id] });
        }
      },
      setCurrentExerciseIndex: (index) =>
        set({ currentExerciseIndex: index }),
      setWorkoutFlowStep: (step) => set({ workoutFlowStep: step }),
      addSetToExercise: (exerciseIndex, workoutSet) => {
        const exercises = [...get().sessionExercises];
        if (exercises[exerciseIndex]) {
          exercises[exerciseIndex] = {
            ...exercises[exerciseIndex],
            sets: [...exercises[exerciseIndex].sets, workoutSet],
          };
          set({ sessionExercises: exercises });
        }
      },
      removeSetFromExercise: (exerciseIndex, setId) => {
        const exercises = [...get().sessionExercises];
        if (exercises[exerciseIndex]) {
          exercises[exerciseIndex] = {
            ...exercises[exerciseIndex],
            sets: exercises[exerciseIndex].sets.filter((s) => s.id !== setId),
          };
          set({ sessionExercises: exercises });
        }
      },
      setLastSessionSets: (exerciseIndex, sets) => {
        const exercises = [...get().sessionExercises];
        if (exercises[exerciseIndex]) {
          exercises[exerciseIndex] = {
            ...exercises[exerciseIndex],
            lastSessionSets: sets,
          };
          set({ sessionExercises: exercises });
        }
      },
      setSyncStatus: (status) => set({ syncStatus: status }),
      reset: () =>
        set({
          activeSession: null,
          selectedDay: null,
          sessionExercises: [],
          selectedExerciseIds: [],
          currentExerciseIndex: 0,
          workoutFlowStep: "day" as WorkoutFlowStep,
        }),
    }),
    {
      name: "gym-app-workout",
    }
  )
);
