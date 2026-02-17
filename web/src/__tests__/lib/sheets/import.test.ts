import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ParsedProgram } from "@/types";

// Storage arrays accessible to both mock and tests
const stores = {
  programs: [] as Record<string, unknown>[],
  trainingDays: [] as Record<string, unknown>[],
  exercises: [] as Record<string, unknown>[],
  programExercises: [] as Record<string, unknown>[],
  nextId: 1,
};

// vi.hoisted ensures these are available when vi.mock factory runs
const {
  mockProgramsAdd,
  mockProgramsUpdate,
  mockProgramsFilter,
  mockTrainingDaysAdd,
  mockExercisesAdd,
  mockExercisesWhere,
  mockProgramExercisesAdd,
  mockTransaction,
} = vi.hoisted(() => ({
  mockProgramsAdd: vi.fn(),
  mockProgramsUpdate: vi.fn(),
  mockProgramsFilter: vi.fn(),
  mockTrainingDaysAdd: vi.fn(),
  mockExercisesAdd: vi.fn(),
  mockExercisesWhere: vi.fn(),
  mockProgramExercisesAdd: vi.fn(),
  mockTransaction: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    programs: {
      add: mockProgramsAdd,
      update: mockProgramsUpdate,
      filter: mockProgramsFilter,
    },
    trainingDays: { add: mockTrainingDaysAdd },
    exercises: { add: mockExercisesAdd, where: mockExercisesWhere },
    programExercises: { add: mockProgramExercisesAdd },
    transaction: mockTransaction,
  },
}));

import { importProgramToDb } from "@/lib/sheets/import";

const SIMPLE_PROGRAM: ParsedProgram = {
  tabName: "2025 2x Daily",
  days: [
    {
      dayNumber: 1,
      dayLabel: "DAY 1",
      exercises: [
        {
          muscleGroup: "Shoulders",
          variants: ["Seated Dumbbell Press", "Cable Press"],
          setCount: 3,
          exerciseOrder: 0,
        },
        {
          muscleGroup: "Triceps",
          variants: ["Rope Pushdowns"],
          setCount: 4,
          exerciseOrder: 1,
        },
      ],
    },
    {
      dayNumber: 2,
      dayLabel: "DAY 2",
      exercises: [
        {
          muscleGroup: "Quads",
          variants: ["Leg Press", "Squat"],
          setCount: 4,
          exerciseOrder: 0,
        },
      ],
    },
  ],
};

function resetStores() {
  stores.programs.length = 0;
  stores.trainingDays.length = 0;
  stores.exercises.length = 0;
  stores.programExercises.length = 0;
  stores.nextId = 1;
}

function wireUpMocks() {
  mockTransaction.mockImplementation(
    async (_mode: string, _tables: unknown[], fn: () => Promise<number>) =>
      fn()
  );

  mockProgramsAdd.mockImplementation(async (item: Record<string, unknown>) => {
    const id = stores.nextId++;
    stores.programs.push({ ...item, id });
    return id;
  });

  mockProgramsUpdate.mockImplementation(
    async (id: number, changes: Record<string, unknown>) => {
      const idx = stores.programs.findIndex((p) => p.id === id);
      if (idx !== -1)
        stores.programs[idx] = { ...stores.programs[idx], ...changes };
    }
  );

  mockProgramsFilter.mockImplementation(
    (fn: (item: Record<string, unknown>) => boolean) => ({
      toArray: vi.fn(async () => stores.programs.filter(fn)),
    })
  );

  mockTrainingDaysAdd.mockImplementation(
    async (item: Record<string, unknown>) => {
      const id = stores.nextId++;
      stores.trainingDays.push({ ...item, id });
      return id;
    }
  );

  mockExercisesAdd.mockImplementation(
    async (item: Record<string, unknown>) => {
      const id = stores.nextId++;
      stores.exercises.push({ ...item, id });
      return id;
    }
  );

  mockExercisesWhere.mockImplementation((field: string) => ({
    equals: (value: unknown) => ({
      and: (fn: (item: Record<string, unknown>) => boolean) => ({
        first: async () =>
          stores.exercises.find(
            (item) => item[field] === value && fn(item)
          ) ?? undefined,
      }),
    }),
  }));

  mockProgramExercisesAdd.mockImplementation(
    async (item: Record<string, unknown>) => {
      const id = stores.nextId++;
      stores.programExercises.push({ ...item, id });
      return id;
    }
  );
}

describe("importProgramToDb", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStores();
    wireUpMocks();
  });

  it("creates a program with the tab name", async () => {
    await importProgramToDb(SIMPLE_PROGRAM);

    expect(stores.programs).toHaveLength(1);
    expect(stores.programs[0].name).toBe("2025 2x Daily");
    expect(stores.programs[0].isActive).toBe(true);
  });

  it("creates the correct number of training days", async () => {
    await importProgramToDb(SIMPLE_PROGRAM);

    expect(stores.trainingDays).toHaveLength(2);
    expect(stores.trainingDays[0].dayNumber).toBe(1);
    expect(stores.trainingDays[0].dayName).toBe("DAY 1");
    expect(stores.trainingDays[1].dayNumber).toBe(2);
    expect(stores.trainingDays[1].dayName).toBe("DAY 2");
  });

  it("creates exercise entries for all variants", async () => {
    await importProgramToDb(SIMPLE_PROGRAM);

    const names = stores.exercises.map((e) => e.name);
    expect(names).toContain("Seated Dumbbell Press");
    expect(names).toContain("Cable Press");
    expect(names).toContain("Rope Pushdowns");
    expect(names).toContain("Leg Press");
    expect(names).toContain("Squat");
    expect(stores.exercises).toHaveLength(5);
  });

  it("creates program exercises with correct targetSets", async () => {
    await importProgramToDb(SIMPLE_PROGRAM);

    expect(stores.programExercises).toHaveLength(3);
    expect(stores.programExercises[0].targetSets).toBe(3);
    expect(stores.programExercises[1].targetSets).toBe(4);
    expect(stores.programExercises[2].targetSets).toBe(4);
  });

  it("deactivates existing active programs", async () => {
    stores.programs.push({ id: 99, name: "Old", isActive: true });

    await importProgramToDb(SIMPLE_PROGRAM);

    expect(mockProgramsUpdate).toHaveBeenCalledWith(
      99,
      expect.objectContaining({ isActive: false })
    );
  });
});
