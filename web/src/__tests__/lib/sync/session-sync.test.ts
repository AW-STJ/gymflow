import { describe, it, expect, vi, beforeEach } from "vitest";
import type { WorkoutSession, SessionExercise } from "@/types";

const {
  mockGet,
  mockUpdate,
  mockSetsWhere,
  mockSessionsWhere,
  mockTrainingDaysGet,
  mockExercisesGet,
} = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockUpdate: vi.fn(),
  mockSetsWhere: vi.fn(),
  mockSessionsWhere: vi.fn(),
  mockTrainingDaysGet: vi.fn(),
  mockExercisesGet: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    workoutSessions: {
      get: mockGet,
      update: mockUpdate,
      where: mockSessionsWhere,
    },
    sets: { where: mockSetsWhere },
    trainingDays: { get: mockTrainingDaysGet },
    exercises: { get: mockExercisesGet },
  },
}));

import {
  syncSessionToSheets,
  getUnsyncedSessionCount,
} from "@/lib/sync/session-sync";

const mockSession: WorkoutSession = {
  id: 1,
  programId: 1,
  trainingDayId: 1,
  sessionDate: "2026-02-12",
  startTime: "2026-02-12T10:30:00.000Z",
  endTime: "2026-02-12T11:00:00.000Z",
  isCompleted: true,
  createdAt: "2026-02-12T10:30:00.000Z",
  syncedToSheets: false,
};

const mockExercises: SessionExercise[] = [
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
    ],
    lastSessionSets: [],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn();
});

describe("syncSessionToSheets", () => {
  it("syncs session and marks as synced on success", async () => {
    mockGet.mockResolvedValue(mockSession);
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    mockUpdate.mockResolvedValue(undefined);

    const result = await syncSessionToSheets(
      1,
      "sheet-123",
      "DAY 1",
      mockExercises,
      "kg"
    );

    expect(result.success).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith("/api/sheets/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: expect.stringContaining('"spreadsheetId":"sheet-123"'),
    });
    expect(mockUpdate).toHaveBeenCalledWith(1, { syncedToSheets: true });
  });

  it("returns error when session not found", async () => {
    mockGet.mockResolvedValue(undefined);

    const result = await syncSessionToSheets(
      999,
      "sheet-123",
      "DAY 1",
      mockExercises,
      "kg"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Session not found");
  });

  it("returns error when no sets to sync", async () => {
    mockGet.mockResolvedValue(mockSession);

    const result = await syncSessionToSheets(
      1,
      "sheet-123",
      "DAY 1",
      [],
      "kg"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("No sets to sync");
  });

  it("returns error when API call fails", async () => {
    mockGet.mockResolvedValue(mockSession);
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Unauthorized" }),
    });

    const result = await syncSessionToSheets(
      1,
      "sheet-123",
      "DAY 1",
      mockExercises,
      "kg"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Unauthorized");
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("handles network errors gracefully", async () => {
    mockGet.mockResolvedValue(mockSession);
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error("Network error")
    );

    const result = await syncSessionToSheets(
      1,
      "sheet-123",
      "DAY 1",
      mockExercises,
      "kg"
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe("Network error");
  });
});

describe("getUnsyncedSessionCount", () => {
  it("returns count of unsynced completed sessions", async () => {
    mockSessionsWhere.mockReturnValue({
      equals: vi.fn().mockReturnValue({
        filter: vi.fn().mockReturnValue({
          count: vi.fn().mockResolvedValue(3),
        }),
      }),
    });

    const count = await getUnsyncedSessionCount();
    expect(count).toBe(3);
  });
});
