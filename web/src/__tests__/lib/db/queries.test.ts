import { describe, it, expect, vi, beforeEach } from "vitest";

const stores = {
  programs: [] as Record<string, unknown>[],
  trainingDays: [] as Record<string, unknown>[],
  exercises: [] as Record<string, unknown>[],
  programExercises: [] as Record<string, unknown>[],
  workoutSessions: [] as Record<string, unknown>[],
  nextId: 1,
};

const {
  mockProgramsFilter,
  mockTrainingDaysWhere,
  mockExercisesBulkGet,
  mockProgramExercisesWhere,
  mockSessionsWhere,
  mockSessionsFilter,
  mockSessionsAdd,
  mockSessionsGet,
} = vi.hoisted(() => ({
  mockProgramsFilter: vi.fn(),
  mockTrainingDaysWhere: vi.fn(),
  mockExercisesBulkGet: vi.fn(),
  mockProgramExercisesWhere: vi.fn(),
  mockSessionsWhere: vi.fn(),
  mockSessionsFilter: vi.fn(),
  mockSessionsAdd: vi.fn(),
  mockSessionsGet: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    programs: { filter: mockProgramsFilter },
    trainingDays: { where: mockTrainingDaysWhere },
    exercises: { bulkGet: mockExercisesBulkGet },
    programExercises: { where: mockProgramExercisesWhere },
    workoutSessions: {
      where: mockSessionsWhere,
      filter: mockSessionsFilter,
      add: mockSessionsAdd,
      get: mockSessionsGet,
    },
  },
}));

import {
  getActiveProgram,
  getTrainingDaysForProgram,
  getExercisesForDay,
  getLastCompletedSession,
  getActiveSession,
  suggestNextDay,
  createWorkoutSession,
} from "@/lib/db/queries";

function resetStores() {
  stores.programs.length = 0;
  stores.trainingDays.length = 0;
  stores.exercises.length = 0;
  stores.programExercises.length = 0;
  stores.workoutSessions.length = 0;
  stores.nextId = 1;
}

function wireUpMocks() {
  mockProgramsFilter.mockImplementation(
    (fn: (item: Record<string, unknown>) => boolean) => ({
      first: vi.fn(async () => stores.programs.find(fn)),
    })
  );

  mockTrainingDaysWhere.mockImplementation((field: string) => ({
    equals: (value: unknown) => ({
      sortBy: vi.fn(async (sortField: string) =>
        stores.trainingDays
          .filter((d) => d[field] === value)
          .sort(
            (a, b) =>
              (a[sortField] as number) - (b[sortField] as number)
          )
      ),
    }),
  }));

  mockProgramExercisesWhere.mockImplementation((field: string) => ({
    equals: (value: unknown) => ({
      sortBy: vi.fn(async (sortField: string) =>
        stores.programExercises
          .filter((pe) => pe[field] === value)
          .sort(
            (a, b) =>
              (a[sortField] as number) - (b[sortField] as number)
          )
      ),
    }),
  }));

  mockExercisesBulkGet.mockImplementation(async (ids: number[]) =>
    ids.map((id) => stores.exercises.find((e) => e.id === id))
  );

  mockSessionsWhere.mockImplementation((field: string) => ({
    equals: (value: unknown) => ({
      filter: (fn: (item: Record<string, unknown>) => boolean) => ({
        reverse: () => ({
          sortBy: vi.fn(async (sortField: string) =>
            stores.workoutSessions
              .filter((s) => s[field] === value && fn(s))
              .sort((a, b) =>
                (b[sortField] as string).localeCompare(
                  a[sortField] as string
                )
              )
          ),
        }),
      }),
    }),
  }));

  mockSessionsFilter.mockImplementation(
    (fn: (item: Record<string, unknown>) => boolean) => ({
      first: vi.fn(async () => stores.workoutSessions.find(fn)),
    })
  );

  mockSessionsAdd.mockImplementation(
    async (item: Record<string, unknown>) => {
      const id = stores.nextId++;
      stores.workoutSessions.push({ ...item, id });
      return id;
    }
  );

  mockSessionsGet.mockImplementation(async (id: number) =>
    stores.workoutSessions.find((s) => s.id === id)
  );
}

describe("Dexie query helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStores();
    wireUpMocks();
  });

  describe("getActiveProgram", () => {
    it("returns the active program", async () => {
      stores.programs.push({ id: 1, name: "Test", isActive: true });
      const result = await getActiveProgram();
      expect(result).toEqual({ id: 1, name: "Test", isActive: true });
    });

    it("returns null when no active program", async () => {
      stores.programs.push({ id: 1, name: "Old", isActive: false });
      const result = await getActiveProgram();
      expect(result).toBeNull();
    });
  });

  describe("getTrainingDaysForProgram", () => {
    it("returns days sorted by dayOrder", async () => {
      stores.trainingDays.push(
        { id: 2, programId: 1, dayNumber: 2, dayName: "DAY 2", dayOrder: 2 },
        { id: 1, programId: 1, dayNumber: 1, dayName: "DAY 1", dayOrder: 1 }
      );
      const days = await getTrainingDaysForProgram(1);
      expect(days).toHaveLength(2);
      expect(days[0].dayName).toBe("DAY 1");
      expect(days[1].dayName).toBe("DAY 2");
    });
  });

  describe("getExercisesForDay", () => {
    it("returns joined exercise + programExercise pairs", async () => {
      stores.programExercises.push(
        { id: 1, trainingDayId: 10, exerciseId: 100, exerciseOrder: 0, targetSets: 3 },
        { id: 2, trainingDayId: 10, exerciseId: 101, exerciseOrder: 1, targetSets: 4 }
      );
      stores.exercises.push(
        { id: 100, name: "Bench Press", muscleGroup: "Chest" },
        { id: 101, name: "Rows", muscleGroup: "Back" }
      );

      const result = await getExercisesForDay(10);
      expect(result).toHaveLength(2);
      expect(result[0].exercise.name).toBe("Bench Press");
      expect(result[0].programExercise.targetSets).toBe(3);
      expect(result[1].exercise.name).toBe("Rows");
    });

    it("returns empty array for day with no exercises", async () => {
      const result = await getExercisesForDay(999);
      expect(result).toEqual([]);
    });
  });

  describe("getActiveSession", () => {
    it("returns incomplete session", async () => {
      stores.workoutSessions.push({ id: 1, isCompleted: false, programId: 1 });
      const result = await getActiveSession();
      expect(result).toBeDefined();
      expect(result!.isCompleted).toBe(false);
    });

    it("returns undefined when all sessions completed", async () => {
      stores.workoutSessions.push({ id: 1, isCompleted: true, programId: 1 });
      const result = await getActiveSession();
      expect(result).toBeUndefined();
    });
  });

  describe("suggestNextDay", () => {
    const days = [
      { id: 10, programId: 1, dayNumber: 1, dayName: "DAY 1", dayOrder: 1 },
      { id: 11, programId: 1, dayNumber: 2, dayName: "DAY 2", dayOrder: 2 },
      { id: 12, programId: 1, dayNumber: 3, dayName: "DAY 3", dayOrder: 3 },
    ];

    it("returns first day when no history", async () => {
      const result = await suggestNextDay(1, days);
      expect(result!.dayName).toBe("DAY 1");
    });

    it("returns next day in sequence", async () => {
      stores.workoutSessions.push({
        id: 1,
        programId: 1,
        trainingDayId: 10,
        isCompleted: true,
        sessionDate: "2026-02-10",
      });
      const result = await suggestNextDay(1, days);
      expect(result!.dayName).toBe("DAY 2");
    });

    it("wraps around to first day", async () => {
      stores.workoutSessions.push({
        id: 1,
        programId: 1,
        trainingDayId: 12,
        isCompleted: true,
        sessionDate: "2026-02-10",
      });
      const result = await suggestNextDay(1, days);
      expect(result!.dayName).toBe("DAY 1");
    });

    it("returns null for empty days array", async () => {
      const result = await suggestNextDay(1, []);
      expect(result).toBeNull();
    });
  });

  describe("createWorkoutSession", () => {
    it("creates a session with correct fields", async () => {
      const session = await createWorkoutSession(1, 10);
      expect(session.programId).toBe(1);
      expect(session.trainingDayId).toBe(10);
      expect(session.isCompleted).toBe(false);
      expect(session.syncedToSheets).toBe(false);
      expect(session.sessionDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(session.startTime).toBeDefined();
    });
  });
});
