import { db } from "@/lib/db";
import type { SessionExercise, WeightUnit } from "@/types";
import { formatSessionForSheet, syncRowsToSheetValues } from "./formatter";

export async function syncSessionToSheets(
  sessionId: number,
  spreadsheetId: string,
  dayName: string,
  exercises: SessionExercise[],
  weightUnit: WeightUnit
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await db.workoutSessions.get(sessionId);
    if (!session) {
      return { success: false, error: "Session not found" };
    }

    const rows = formatSessionForSheet(session, dayName, exercises);
    if (rows.length === 0) {
      return { success: false, error: "No sets to sync" };
    }

    const values = syncRowsToSheetValues(rows, weightUnit);

    const response = await fetch("/api/sheets/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spreadsheetId, values }),
    });

    if (!response.ok) {
      const data = await response.json();
      return { success: false, error: data.error || "Sync failed" };
    }

    await db.workoutSessions.update(sessionId, { syncedToSheets: true });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function syncAllUnsyncedSessions(
  spreadsheetId: string,
  weightUnit: WeightUnit
): Promise<{ synced: number; failed: number }> {
  const unsynced = await db.workoutSessions
    .where("syncedToSheets")
    .equals(0)
    .filter((s) => s.isCompleted)
    .toArray();

  let synced = 0;
  let failed = 0;

  for (const session of unsynced) {
    if (!session.id) continue;

    // Look up training day name
    const trainingDay = await db.trainingDays.get(session.trainingDayId);
    const dayName = trainingDay?.dayName ?? `Day ${session.trainingDayId}`;

    // Get sets for this session
    const sets = await db.sets
      .where("workoutSessionId")
      .equals(session.id)
      .toArray();

    // Group sets by exercise
    const exerciseIds = [...new Set(sets.map((s) => s.exerciseId))];
    const exercises: SessionExercise[] = [];

    for (const exerciseId of exerciseIds) {
      const exercise = await db.exercises.get(exerciseId);
      if (!exercise) continue;

      const exerciseSets = sets
        .filter((s) => s.exerciseId === exerciseId)
        .sort((a, b) => a.setNumber - b.setNumber);

      exercises.push({
        exercise,
        programExercise: {
          trainingDayId: session.trainingDayId,
          exerciseId,
          targetSets: exerciseSets.length,
          exerciseOrder: 0,
        },
        sets: exerciseSets,
        lastSessionSets: [],
      });
    }

    const result = await syncSessionToSheets(
      session.id,
      spreadsheetId,
      dayName,
      exercises,
      weightUnit
    );

    if (result.success) {
      synced++;
    } else {
      failed++;
    }
  }

  return { synced, failed };
}

export async function getUnsyncedSessionCount(): Promise<number> {
  return db.workoutSessions
    .where("syncedToSheets")
    .equals(0)
    .filter((s) => s.isCompleted)
    .count();
}
