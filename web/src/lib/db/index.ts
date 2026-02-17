import Dexie, { type EntityTable } from "dexie";
import type {
  Program,
  TrainingDay,
  Exercise,
  ProgramExercise,
  WorkoutSession,
  WorkoutSet,
  SyncQueueItem,
  UserSettings,
} from "@/types";

const db = new Dexie("GymAppDB") as Dexie & {
  programs: EntityTable<Program, "id">;
  trainingDays: EntityTable<TrainingDay, "id">;
  exercises: EntityTable<Exercise, "id">;
  programExercises: EntityTable<ProgramExercise, "id">;
  workoutSessions: EntityTable<WorkoutSession, "id">;
  sets: EntityTable<WorkoutSet, "id">;
  syncQueue: EntityTable<SyncQueueItem, "id">;
  userSettings: EntityTable<UserSettings, "key">;
};

db.version(1).stores({
  programs: "++id, name, isActive",
  trainingDays: "++id, programId, dayNumber",
  exercises: "++id, name, muscleGroup",
  programExercises: "++id, trainingDayId, exerciseId, exerciseOrder",
  workoutSessions: "++id, programId, trainingDayId, sessionDate, syncedToSheets",
  sets: "++id, workoutSessionId, exerciseId, timestamp, syncedToSheets",
  syncQueue: "++id, operationType, entityType, processedAt",
  userSettings: "key",
});

export { db };
