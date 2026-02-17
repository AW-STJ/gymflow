import type {
  WorkoutSession,
  SessionExercise,
  WeightUnit,
} from "@/types";

export interface SyncRow {
  date: string;
  time: string;
  dayName: string;
  exerciseName: string;
  muscleGroup: string;
  setNumber: number;
  weightKg: number;
  reps: number;
}

const KG_TO_LBS = 2.20462;

export function formatSessionForSheet(
  session: WorkoutSession,
  dayName: string,
  exercises: SessionExercise[]
): SyncRow[] {
  const rows: SyncRow[] = [];
  const date = session.sessionDate;
  const time = session.startTime
    ? new Date(session.startTime).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
    : "";

  for (const ex of exercises) {
    for (const set of ex.sets) {
      rows.push({
        date,
        time,
        dayName,
        exerciseName: ex.exercise.name,
        muscleGroup: ex.exercise.muscleGroup,
        setNumber: set.setNumber,
        weightKg: set.weightKg,
        reps: set.reps,
      });
    }
  }

  return rows;
}

export function syncRowsToSheetValues(
  rows: SyncRow[],
  weightUnit: WeightUnit
): (string | number)[][] {
  return rows.map((row) => {
    const weight =
      weightUnit === "lbs"
        ? Math.round(row.weightKg * KG_TO_LBS * 10) / 10
        : row.weightKg;

    return [
      row.date,
      row.time,
      row.dayName,
      row.exerciseName,
      row.muscleGroup,
      row.setNumber,
      weight,
      row.reps,
    ];
  });
}

export const SHEET_HEADER_ROW = [
  "Date",
  "Time",
  "Day",
  "Exercise",
  "Muscle Group",
  "Set",
  "Weight",
  "Reps",
];
