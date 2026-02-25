// Core domain types for the Micro-Session Workout Tracker

export interface Program {
  id?: number;
  name: string;
  isActive: boolean;
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingDay {
  id?: number;
  programId: number;
  dayNumber: number;
  dayName: string;
  dayOrder: number;
}

export interface Exercise {
  id?: number;
  name: string;
  muscleGroup: string;
  equipment?: string;
  description?: string;
  isCustom: boolean;
  createdAt: string;
}

export interface ProgramExercise {
  id?: number;
  trainingDayId: number;
  exerciseId: number;
  targetSets: number;
  targetRepsMin?: number;
  targetRepsMax?: number;
  exerciseOrder: number;
}

export interface WorkoutSession {
  id?: number;
  programId: number;
  trainingDayId: number;
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
  syncedToSheets: boolean;
}

export interface WorkoutSet {
  id?: number;
  workoutSessionId: number;
  exerciseId: number;
  setNumber: number;
  weightKg: number;
  reps: number;
  isWarmup?: boolean;
  equipmentVariation?: string;
  rpe?: number;
  timestamp: string;
  notes?: string;
  syncedToSheets: boolean;
}

export interface SyncQueueItem {
  id?: number;
  operationType: "INSERT" | "UPDATE" | "DELETE";
  entityType: "workout_session" | "set";
  entityId: number;
  payload: string;
  retryCount: number;
  lastError?: string;
  createdAt: string;
  processedAt?: string;
}

export interface UserSettings {
  key: string;
  value: string;
  updatedAt: string;
}

// UI-specific types

export type WeightUnit = "kg" | "lbs";

export interface SessionExercise {
  exercise: Exercise;
  programExercise?: ProgramExercise;
  targetSets: number;
  sets: WorkoutSet[];
  lastSessionSets: WorkoutSet[];
}

export type SyncStatus = "synced" | "syncing" | "pending" | "failed";

// Parser output types (intermediate representation before saving to Dexie)

export interface ParsedExerciseBlock {
  muscleGroup: string;
  variants: string[];
  setCount: number;
  exerciseOrder: number;
}

export interface ParsedTrainingDay {
  dayNumber: number;
  dayLabel: string;
  exercises: ParsedExerciseBlock[];
}

export interface ParsedProgram {
  tabName: string;
  days: ParsedTrainingDay[];
}
