import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/db", () => ({
  db: {
    userSettings: {
      bulkPut: vi.fn(),
      bulkDelete: vi.fn(),
      put: vi.fn(),
      get: vi.fn(),
    },
  },
}));

// Cast to plain mock types to avoid Dexie's PromiseExtended constraints
const { db: mockDb } = (await import("@/lib/db")) as unknown as {
  db: {
    userSettings: {
      bulkPut: ReturnType<typeof vi.fn>;
      bulkDelete: ReturnType<typeof vi.fn>;
      put: ReturnType<typeof vi.fn>;
      get: ReturnType<typeof vi.fn>;
    };
  };
};

import {
  persistSheetSelection,
  clearSheetSelection,
  loadSheetSelection,
  persistTabSelection,
} from "@/lib/sheets/persist";

describe("persistSheetSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("writes both id and name to userSettings", async () => {
    await persistSheetSelection("sheet-abc", "My Workouts");

    expect(mockDb.userSettings.bulkPut).toHaveBeenCalledOnce();
    const args = mockDb.userSettings.bulkPut.mock.calls[0][0];
    expect(args).toHaveLength(2);
    expect(args[0]).toMatchObject({
      key: "connectedSheetId",
      value: "sheet-abc",
    });
    expect(args[1]).toMatchObject({
      key: "connectedSheetName",
      value: "My Workouts",
    });
  });

  it("includes ISO timestamp in updatedAt", async () => {
    await persistSheetSelection("id", "name");

    const args = mockDb.userSettings.bulkPut.mock.calls[0][0];
    expect(args[0].updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(args[1].updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

describe("clearSheetSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes all connection keys from userSettings", async () => {
    await clearSheetSelection();

    expect(mockDb.userSettings.bulkDelete).toHaveBeenCalledWith([
      "connectedSheetId",
      "connectedSheetName",
      "connectedTabName",
    ]);
  });
});

describe("persistTabSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("writes tab name to userSettings", async () => {
    await persistTabSelection("2025 2x Daily");

    expect(mockDb.userSettings.put).toHaveBeenCalledOnce();
    const arg = mockDb.userSettings.put.mock.calls[0][0];
    expect(arg).toMatchObject({
      key: "connectedTabName",
      value: "2025 2x Daily",
    });
    expect(arg.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

describe("loadSheetSelection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns id and name when both exist", async () => {
    mockDb.userSettings.get.mockImplementation(async (key: string) => {
      if (key === "connectedSheetId")
        return { key, value: "sheet-123", updatedAt: "" };
      if (key === "connectedSheetName")
        return { key, value: "Workout Log", updatedAt: "" };
      return undefined;
    });

    const result = await loadSheetSelection();
    expect(result).toEqual({ id: "sheet-123", name: "Workout Log" });
  });

  it("returns null when neither key exists", async () => {
    mockDb.userSettings.get.mockResolvedValue(undefined);

    const result = await loadSheetSelection();
    expect(result).toBeNull();
  });

  it("returns null when only one key exists", async () => {
    mockDb.userSettings.get.mockImplementation(async (key: string) => {
      if (key === "connectedSheetId")
        return { key, value: "sheet-123", updatedAt: "" };
      return undefined;
    });

    const result = await loadSheetSelection();
    expect(result).toBeNull();
  });
});
