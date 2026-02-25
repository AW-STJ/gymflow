import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const {
  mockGetCompletedSessions,
  mockGetTrainingDayById,
  mockGetSetsForSession,
  mockGetExerciseById,
  mockRouterPush,
  mockGetSessionExercisesForEdit,
} = vi.hoisted(() => ({
  mockGetCompletedSessions: vi.fn(),
  mockGetTrainingDayById: vi.fn(),
  mockGetSetsForSession: vi.fn(),
  mockGetExerciseById: vi.fn(),
  mockRouterPush: vi.fn(),
  mockGetSessionExercisesForEdit: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: vi.fn(),
  }),
}));

vi.mock("@/lib/db/queries", () => ({
  getCompletedSessions: (...args: unknown[]) =>
    mockGetCompletedSessions(...args),
  getTrainingDayById: (...args: unknown[]) => mockGetTrainingDayById(...args),
  getSetsForSession: (...args: unknown[]) => mockGetSetsForSession(...args),
  getExerciseById: (...args: unknown[]) => mockGetExerciseById(...args),
  getSessionExercisesForEdit: (...args: unknown[]) => mockGetSessionExercisesForEdit(...args),
}));

vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: (fn: () => Promise<unknown>, deps: unknown[] = []) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const react = require("react");
    const [data, setData] = react.useState(undefined);
    react.useEffect(() => {
      fn().then(setData);
    }, deps);
    return data;
  },
}));

vi.mock("@/stores/settings-store", () => ({
  useSettingsStore: vi.fn((selector) =>
    selector({
      weightUnit: "kg" as const,
      connectedSheetName: null,
    })
  ),
}));

import { HistoryList } from "@/components/workout/history-list";

const makeSessions = () => [
  {
    id: 1,
    programId: 1,
    trainingDayId: 1,
    sessionDate: "2026-02-12",
    startTime: "2026-02-12T10:30:00.000Z",
    endTime: "2026-02-12T11:00:00.000Z",
    isCompleted: true,
    createdAt: "2026-02-12T10:30:00.000Z",
    syncedToSheets: true,
  },
  {
    id: 2,
    programId: 1,
    trainingDayId: 2,
    sessionDate: "2026-02-13",
    startTime: "2026-02-13T09:00:00.000Z",
    endTime: "2026-02-13T09:30:00.000Z",
    isCompleted: true,
    createdAt: "2026-02-13T09:00:00.000Z",
    syncedToSheets: false,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockGetTrainingDayById.mockImplementation((id: number) =>
    Promise.resolve({ id, dayName: `DAY ${id}`, dayNumber: id, dayOrder: id, programId: 1 })
  );
});

describe("HistoryList", () => {
  it("shows empty state when no sessions", async () => {
    mockGetCompletedSessions.mockResolvedValue([]);
    render(<HistoryList />);
    await waitFor(() => {
      expect(
        screen.getByText(/No workouts logged yet/)
      ).toBeInTheDocument();
    });
  });

  it("shows session cards with dates and sync status", async () => {
    mockGetCompletedSessions.mockResolvedValue(makeSessions());
    render(<HistoryList />);

    await waitFor(() => {
      expect(screen.getByText("Synced")).toBeInTheDocument();
      expect(screen.getByText("Pending")).toBeInTheDocument();
    });
  });

  it("shows day name for each session", async () => {
    mockGetCompletedSessions.mockResolvedValue(makeSessions());
    render(<HistoryList />);

    await waitFor(() => {
      expect(screen.getByText("DAY 1")).toBeInTheDocument();
      expect(screen.getByText("DAY 2")).toBeInTheDocument();
    });
  });

  it("expands session to show detail on click", async () => {
    const user = userEvent.setup();
    mockGetCompletedSessions.mockResolvedValue([makeSessions()[0]]);
    mockGetSetsForSession.mockResolvedValue([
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
    ]);
    mockGetExerciseById.mockResolvedValue({
      id: 1,
      name: "Bench Press",
      muscleGroup: "Chest",
      isCustom: false,
      createdAt: "2026-01-01",
    });

    render(<HistoryList />);

    await waitFor(() => {
      expect(screen.getByText("DAY 1")).toBeInTheDocument();
    });

    // Click to expand
    const expandButton = screen.getByRole("button");
    await user.click(expandButton);

    await waitFor(() => {
      expect(screen.getByText("Bench Press")).toBeInTheDocument();
      expect(screen.getByText(/60 kg x 10/)).toBeInTheDocument();
    });
  });
});
