import { describe, it, expect } from "vitest";
import {
  formatSessionForSheet,
  syncRowsToSheetValues,
  SHEET_HEADER_ROW,
} from "@/lib/sync/formatter";
import type { WorkoutSession, SessionExercise } from "@/types";

const makeSession = (overrides?: Partial<WorkoutSession>): WorkoutSession => ({
  id: 1,
  programId: 1,
  trainingDayId: 1,
  sessionDate: "2026-02-12",
  startTime: "2026-02-12T10:30:00.000Z",
  endTime: "2026-02-12T11:00:00.000Z",
  isCompleted: true,
  createdAt: "2026-02-12T10:30:00.000Z",
  syncedToSheets: false,
  ...overrides,
});

const makeExercises = (): SessionExercise[] => [
  {
    exercise: {
      id: 1,
      name: "Bench Press",
      muscleGroup: "Chest",
      isCustom: false,
      createdAt: "2026-01-01",
    },
    programExercise: {
      id: 1,
      trainingDayId: 1,
      exerciseId: 1,
      targetSets: 3,
      exerciseOrder: 1,
    },
    sets: [
      {
        id: 1,
        workoutSessionId: 1,
        exerciseId: 1,
        setNumber: 1,
        weightKg: 60,
        reps: 10,
        timestamp: "2026-02-12T10:31:00.000Z",
        syncedToSheets: false,
      },
      {
        id: 2,
        workoutSessionId: 1,
        exerciseId: 1,
        setNumber: 2,
        weightKg: 65,
        reps: 8,
        timestamp: "2026-02-12T10:33:00.000Z",
        syncedToSheets: false,
      },
    ],
    lastSessionSets: [],
  },
  {
    exercise: {
      id: 2,
      name: "Lat Pulldown",
      muscleGroup: "Back",
      isCustom: false,
      createdAt: "2026-01-01",
    },
    programExercise: {
      id: 2,
      trainingDayId: 1,
      exerciseId: 2,
      targetSets: 3,
      exerciseOrder: 2,
    },
    sets: [
      {
        id: 3,
        workoutSessionId: 1,
        exerciseId: 2,
        setNumber: 1,
        weightKg: 50,
        reps: 12,
        timestamp: "2026-02-12T10:40:00.000Z",
        syncedToSheets: false,
      },
    ],
    lastSessionSets: [],
  },
];

describe("formatSessionForSheet", () => {
  it("flattens session into one row per set", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", makeExercises());
    expect(rows).toHaveLength(3);
  });

  it("populates fields correctly", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", makeExercises());
    expect(rows[0]).toMatchObject({
      date: "2026-02-12",
      dayName: "DAY 1",
      exerciseName: "Bench Press",
      muscleGroup: "Chest",
      setNumber: 1,
      weightKg: 60,
      reps: 10,
    });
  });

  it("handles session with no startTime", () => {
    const rows = formatSessionForSheet(
      makeSession({ startTime: undefined }),
      "DAY 1",
      makeExercises()
    );
    expect(rows[0].time).toBe("");
  });

  it("returns empty array for no exercises", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", []);
    expect(rows).toEqual([]);
  });
});

describe("syncRowsToSheetValues", () => {
  it("converts rows to 2D values array in kg", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", makeExercises());
    const values = syncRowsToSheetValues(rows, "kg");
    expect(values).toHaveLength(3);
    expect(values[0][6]).toBe(60); // weight in kg
  });

  it("converts weight to lbs when unit is lbs", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", makeExercises());
    const values = syncRowsToSheetValues(rows, "lbs");
    // 60 kg * 2.20462 = 132.2772 → rounded to 132.3
    expect(values[0][6]).toBeCloseTo(132.3, 1);
  });

  it("includes all columns in order", () => {
    const rows = formatSessionForSheet(makeSession(), "DAY 1", makeExercises());
    const values = syncRowsToSheetValues(rows, "kg");
    const firstRow = values[0];
    expect(firstRow).toHaveLength(8);
    // [date, time, day, exercise, muscleGroup, set, weight, reps]
    expect(firstRow[0]).toBe("2026-02-12");
    expect(firstRow[3]).toBe("Bench Press");
    expect(firstRow[5]).toBe(1);
    expect(firstRow[7]).toBe(10);
  });
});

describe("SHEET_HEADER_ROW", () => {
  it("has 8 columns matching data format", () => {
    expect(SHEET_HEADER_ROW).toHaveLength(8);
    expect(SHEET_HEADER_ROW[0]).toBe("Date");
    expect(SHEET_HEADER_ROW[7]).toBe("Reps");
  });
});
