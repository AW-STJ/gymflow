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

interface WorkoutState {
  // Active session
  activeSession: WorkoutSession | null;
  selectedDay: TrainingDay | null;
  sessionExercises: SessionExercise[];
  selectedExerciseIds: number[];
  expandedExerciseIndex: number | null;

  // Edit mode (history editing)
  isEditMode: boolean;
  editingSessionId: number | null;

  // Sync
  syncStatus: SyncStatus;

  // Actions
  setActiveSession: (session: WorkoutSession | null) => void;
  setSelectedDay: (day: TrainingDay | null) => void;
  setSessionExercises: (exercises: SessionExercise[]) => void;
  setSelectedExerciseIds: (ids: number[]) => void;
  toggleExerciseId: (id: number) => void;
  setExpandedExerciseIndex: (index: number | null) => void;
  addSetToExercise: (exerciseIndex: number, set: WorkoutSet) => void;
  removeSetFromExercise: (exerciseIndex: number, setId: number) => void;
  updateSetInExercise: (
    exerciseIndex: number,
    setId: number,
    changes: { weightKg?: number; reps?: number }
  ) => void;
  setLastSessionSets: (exerciseIndex: number, sets: WorkoutSet[]) => void;
  addExerciseToSession: (se: SessionExercise) => void;
  setEditMode: (
    sessionId: number,
    session: WorkoutSession,
    exercises: SessionExercise[]
  ) => void;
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
      expandedExerciseIndex: null,
      isEditMode: false,
      editingSessionId: null,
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
      setExpandedExerciseIndex: (index) =>
        set({ expandedExerciseIndex: index }),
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
      updateSetInExercise: (exerciseIndex, setId, changes) => {
        const exercises = [...get().sessionExercises];
        if (exercises[exerciseIndex]) {
          exercises[exerciseIndex] = {
            ...exercises[exerciseIndex],
            sets: exercises[exerciseIndex].sets.map((s) =>
              s.id === setId ? { ...s, ...changes } : s
            ),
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
      addExerciseToSession: (se) => {
        const exercises = [...get().sessionExercises, se];
        set({
          sessionExercises: exercises,
          expandedExerciseIndex: exercises.length - 1,
        });
      },
      setEditMode: (sessionId, session, exercises) =>
        set({
          isEditMode: true,
          editingSessionId: sessionId,
          activeSession: session,
          sessionExercises: exercises,
          expandedExerciseIndex: 0,
        }),
      setSyncStatus: (status) => set({ syncStatus: status }),
      reset: () =>
        set({
          activeSession: null,
          selectedDay: null,
          sessionExercises: [],
          selectedExerciseIds: [],
          expandedExerciseIndex: null,
          isEditMode: false,
          editingSessionId: null,
        }),
    }),
    {
      name: "gym-app-workout",
      partialize: (state) => ({
        activeSession: state.activeSession,
        selectedDay: state.selectedDay,
        sessionExercises: state.sessionExercises,
        selectedExerciseIds: state.selectedExerciseIds,
        syncStatus: state.syncStatus,
        isEditMode: state.isEditMode,
        editingSessionId: state.editingSessionId,
      }),
    }
  )
);
