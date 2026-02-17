import { describe, it, expect, vi, beforeEach } from "vitest";

const stores = {
  workoutSessions: [] as Record<string, unknown>[],
  sets: [] as Record<string, unknown>[],
  syncQueue: [] as Record<string, unknown>[],
  nextSessionId: 1,
  nextSetId: 1,
  nextSyncId: 1,
};

const {
  mockSessionsWhere,
  mockSetsWhere,
  mockSetsAdd,
  mockSetsDelete,
  mockSessionsUpdate,
} = vi.hoisted(() => ({
  mockSessionsWhere: vi.fn(),
  mockSetsWhere: vi.fn(),
  mockSetsAdd: vi.fn(),
  mockSetsDelete: vi.fn(),
  mockSessionsUpdate: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    workoutSessions: {
      where: mockSessionsWhere,
      update: mockSessionsUpdate,
    },
    sets: {
      where: mockSetsWhere,
      add: mockSetsAdd,
      delete: mockSetsDelete,
    },
  },
}));

vi.mock("@/lib/sync/queue", () => ({
  addToSyncQueue: vi.fn(async (item: Record<string, unknown>) => {
    stores.syncQueue.push({ ...item, id: stores.nextSyncId++ });
  }),
}));

import {
  getLastSessionSets,
  saveWorkoutSet,
  completeWorkoutSession,
  deleteWorkoutSet,
} from "@/lib/db/queries";
import { addToSyncQueue } from "@/lib/sync/queue";

function resetStores() {
  stores.workoutSessions.length = 0;
  stores.sets.length = 0;
  stores.syncQueue.length = 0;
  stores.nextSessionId = 1;
  stores.nextSetId = 1;
  stores.nextSyncId = 1;
}

function wireUpMocks() {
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

  mockSetsWhere.mockImplementation((field: string) => ({
    equals: (value: unknown) => ({
      toArray: vi.fn(async () =>
        stores.sets.filter((s) => s[field] === value)
      ),
    }),
  }));

  mockSetsAdd.mockImplementation(async (item: Record<string, unknown>) => {
    const id = stores.nextSetId++;
    stores.sets.push({ ...item, id });
    return id;
  });

  mockSetsDelete.mockImplementation(async (id: number) => {
    const idx = stores.sets.findIndex((s) => s.id === id);
    if (idx >= 0) stores.sets.splice(idx, 1);
  });

  mockSessionsUpdate.mockImplementation(
    async (id: number, changes: Record<string, unknown>) => {
      const session = stores.workoutSessions.find((s) => s.id === id);
      if (session) Object.assign(session, changes);
    }
  );
}

describe("Set query helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStores();
    wireUpMocks();
  });

  describe("getLastSessionSets", () => {
    it("returns sets from the last completed session for an exercise", async () => {
      stores.workoutSessions.push({
        id: 1,
        programId: 1,
        isCompleted: true,
        sessionDate: "2026-02-10",
      });

      stores.sets.push(
        { id: 1, workoutSessionId: 1, exerciseId: 100, setNumber: 1, weightKg: 50, reps: 12 },
        { id: 2, workoutSessionId: 1, exerciseId: 100, setNumber: 2, weightKg: 55, reps: 10 },
        { id: 3, workoutSessionId: 1, exerciseId: 200, setNumber: 1, weightKg: 30, reps: 15 }
      );

      const result = await getLastSessionSets(100, 1);

      expect(result).toHaveLength(2);
      expect(result[0].setNumber).toBe(1);
      expect(result[0].weightKg).toBe(50);
      expect(result[1].setNumber).toBe(2);
      expect(result[1].weightKg).toBe(55);
    });

    it("returns empty array when no completed sessions exist", async () => {
      const result = await getLastSessionSets(100, 1);
      expect(result).toEqual([]);
    });
  });

  describe("saveWorkoutSet", () => {
    it("saves set to db and adds to sync queue", async () => {
      const set = {
        workoutSessionId: 1,
        exerciseId: 100,
        setNumber: 1,
        weightKg: 50,
        reps: 12,
        timestamp: "2026-02-12T10:00:00.000Z",
        syncedToSheets: false,
      };

      const result = await saveWorkoutSet(set);

      expect(result.id).toBe(1);
      expect(result.weightKg).toBe(50);
      expect(mockSetsAdd).toHaveBeenCalledWith(set);
      expect(addToSyncQueue).toHaveBeenCalledWith({
        operationType: "INSERT",
        entityType: "set",
        entityId: 1,
        payload: expect.any(String),
      });
    });
  });

  describe("completeWorkoutSession", () => {
    it("marks session as completed with end time", async () => {
      stores.workoutSessions.push({
        id: 5,
        programId: 1,
        isCompleted: false,
      });

      await completeWorkoutSession(5);

      expect(mockSessionsUpdate).toHaveBeenCalledWith(5, {
        isCompleted: true,
        endTime: expect.any(String),
      });
    });
  });

  describe("deleteWorkoutSet", () => {
    it("deletes the set from db", async () => {
      stores.sets.push({ id: 3, workoutSessionId: 1, exerciseId: 100 });

      await deleteWorkoutSet(3);

      expect(mockSetsDelete).toHaveBeenCalledWith(3);
      expect(stores.sets).toHaveLength(0);
    });
  });
});
