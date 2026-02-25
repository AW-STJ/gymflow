import { db } from "@/lib/db";
import type {
  Program,
  TrainingDay,
  Exercise,
  ProgramExercise,
  WorkoutSession,
  WorkoutSet,
  SessionExercise,
} from "@/types";
import { addToSyncQueue } from "@/lib/sync/queue";

export interface DayExercise {
  exercise: Exercise;
  programExercise: ProgramExercise;
}

export async function getActiveProgram(): Promise<Program | null> {
  const program = await db.programs.filter((p) => p.isActive).first();
  return program ?? null;
}

export async function getTrainingDaysForProgram(
  programId: number
): Promise<TrainingDay[]> {
  return db.trainingDays
    .where("programId")
    .equals(programId)
    .sortBy("dayOrder");
}

export async function getExercisesForDay(
  trainingDayId: number
): Promise<DayExercise[]> {
  const programExercises = await db.programExercises
    .where("trainingDayId")
    .equals(trainingDayId)
    .sortBy("exerciseOrder");

  const exerciseIds = programExercises
    .map((pe) => pe.exerciseId)
    .filter((id): id is number => id !== undefined);

  const exercises = await db.exercises.bulkGet(exerciseIds);

  const results: DayExercise[] = [];
  for (let i = 0; i < programExercises.length; i++) {
    const exercise = exercises[i];
    if (exercise) {
      results.push({
        exercise,
        programExercise: programExercises[i],
      });
    }
  }

  return results;
}

export async function getLastCompletedSession(
  programId: number
): Promise<WorkoutSession | undefined> {
  const sessions = await db.workoutSessions
    .where("programId")
    .equals(programId)
    .filter((s) => s.isCompleted)
    .reverse()
    .sortBy("sessionDate");

  return sessions[0];
}

export async function getActiveSession(): Promise<
  WorkoutSession | undefined
> {
  return db.workoutSessions.filter((s) => !s.isCompleted).first();
}

export async function suggestNextDay(
  programId: number,
  days: TrainingDay[]
): Promise<TrainingDay | null> {
  if (days.length === 0) return null;

  const lastSession = await getLastCompletedSession(programId);
  if (!lastSession) return days[0];

  const lastDayIndex = days.findIndex(
    (d) => d.id === lastSession.trainingDayId
  );
  if (lastDayIndex === -1) return days[0];

  const nextIndex = (lastDayIndex + 1) % days.length;
  return days[nextIndex];
}

export async function getLastSessionSets(
  exerciseId: number,
  programId: number
): Promise<WorkoutSet[]> {
  const sessions = await db.workoutSessions
    .where("programId")
    .equals(programId)
    .filter((s) => s.isCompleted)
    .reverse()
    .sortBy("sessionDate");

  const lastSession = sessions[0];
  if (!lastSession || !lastSession.id) return [];

  const sets = await db.sets
    .where("workoutSessionId")
    .equals(lastSession.id)
    .toArray();

  return sets
    .filter((s) => s.exerciseId === exerciseId)
    .sort((a, b) => a.setNumber - b.setNumber);
}

export async function saveWorkoutSet(
  set: Omit<WorkoutSet, "id">
): Promise<WorkoutSet> {
  const id = (await db.sets.add(set)) as number;
  await addToSyncQueue({
    operationType: "INSERT",
    entityType: "set",
    entityId: id,
    payload: JSON.stringify({ ...set, id }),
  });
  return { ...set, id };
}

export async function completeWorkoutSession(
  sessionId: number
): Promise<void> {
  await db.workoutSessions.update(sessionId, {
    isCompleted: true,
    endTime: new Date().toISOString(),
  });
}

export async function deleteWorkoutSet(setId: number): Promise<void> {
  await db.sets.delete(setId);
}

export async function createWorkoutSession(
  programId: number,
  trainingDayId: number
): Promise<WorkoutSession> {
  const now = new Date().toISOString();
  const today = now.split("T")[0];

  const id = (await db.workoutSessions.add({
    programId,
    trainingDayId,
    sessionDate: today,
    startTime: now,
    isCompleted: false,
    createdAt: now,
    syncedToSheets: false,
  })) as number;

  const session = await db.workoutSessions.get(id);
  return session!;
}

export async function getCompletedSessions(
  limit?: number
): Promise<WorkoutSession[]> {
  let sessions = await db.workoutSessions
    .filter((s) => s.isCompleted)
    .reverse()
    .sortBy("sessionDate");

  if (limit !== undefined) {
    sessions = sessions.slice(0, limit);
  }

  return sessions;
}

export async function getSetsForSession(
  sessionId: number
): Promise<WorkoutSet[]> {
  const sets = await db.sets
    .where("workoutSessionId")
    .equals(sessionId)
    .toArray();

  return sets.sort((a, b) => {
    if (a.exerciseId !== b.exerciseId) return a.exerciseId - b.exerciseId;
    return a.setNumber - b.setNumber;
  });
}

export async function getExerciseById(
  exerciseId: number
): Promise<Exercise | undefined> {
  return db.exercises.get(exerciseId);
}

export async function getTrainingDayById(
  trainingDayId: number
): Promise<TrainingDay | undefined> {
  return db.trainingDays.get(trainingDayId);
}

export async function searchExercises(query: string): Promise<Exercise[]> {
  const lowerQuery = query.toLowerCase();
  return db.exercises
    .filter(
      (e) =>
        e.name.toLowerCase().includes(lowerQuery) ||
        e.muscleGroup.toLowerCase().includes(lowerQuery)
    )
    .toArray();
}

export async function createCustomExercise(
  name: string,
  muscleGroup: string
): Promise<Exercise> {
  const now = new Date().toISOString();
  const exercise: Omit<Exercise, "id"> = {
    name,
    muscleGroup,
    isCustom: true,
    createdAt: now,
  };
  const id = (await db.exercises.add(exercise as Exercise)) as number;
  return { ...exercise, id };
}

export async function getSessionWithDetails(sessionId: number): Promise<{
  session: WorkoutSession;
  dayName: string;
  exercises: SessionExercise[];
} | null> {
  const session = await db.workoutSessions.get(sessionId);
  if (!session) return null;

  const trainingDay = await db.trainingDays.get(session.trainingDayId);
  const dayName = trainingDay?.dayName ?? "Workout";

  const sets = await getSetsForSession(sessionId);
  const exerciseIds = [...new Set(sets.map((s) => s.exerciseId))];

  const exercises: SessionExercise[] = [];
  for (const exerciseId of exerciseIds) {
    const exercise = await db.exercises.get(exerciseId);
    if (!exercise) continue;

    const exerciseSets = sets.filter((s) => s.exerciseId === exerciseId);
    exercises.push({
      exercise,
      targetSets: exerciseSets.length,
      sets: exerciseSets,
      lastSessionSets: [],
    });
  }

  return { session, dayName, exercises };
}

export async function updateWorkoutSet(
  setId: number,
  changes: { weightKg?: number; reps?: number }
): Promise<void> {
  await db.sets.update(setId, changes);
  await addToSyncQueue({
    operationType: "UPDATE",
    entityType: "set",
    entityId: setId,
    payload: JSON.stringify({ id: setId, ...changes }),
  });
}

export async function getSessionExercisesForEdit(
  sessionId: number,
  programId: number
): Promise<SessionExercise[]> {
  const sets = await getSetsForSession(sessionId);
  const exerciseIds = [...new Set(sets.map((s) => s.exerciseId))];

  const exercises: SessionExercise[] = [];
  for (const exerciseId of exerciseIds) {
    const exercise = await db.exercises.get(exerciseId);
    if (!exercise) continue;

    const exerciseSets = sets.filter((s) => s.exerciseId === exerciseId);
    const lastSets = await getLastSessionSets(exerciseId, programId);

    exercises.push({
      exercise,
      targetSets: exerciseSets.length,
      sets: exerciseSets,
      lastSessionSets: lastSets,
    });
  }

  return exercises;
}
