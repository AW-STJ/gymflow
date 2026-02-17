import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const {
  mockRouterPush,
  mockRouterReplace,
  mockGetLastSessionSets,
  mockSaveWorkoutSet,
  mockCompleteWorkoutSession,
  mockDeleteWorkoutSet,
} = vi.hoisted(() => ({
  mockRouterPush: vi.fn(),
  mockRouterReplace: vi.fn(),
  mockGetLastSessionSets: vi.fn(),
  mockSaveWorkoutSet: vi.fn(),
  mockCompleteWorkoutSession: vi.fn(),
  mockDeleteWorkoutSet: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
  }),
}));

vi.mock("@/lib/db/queries", () => ({
  getLastSessionSets: (...args: unknown[]) => mockGetLastSessionSets(...args),
  saveWorkoutSet: (...args: unknown[]) => mockSaveWorkoutSet(...args),
  completeWorkoutSession: (...args: unknown[]) =>
    mockCompleteWorkoutSession(...args),
  deleteWorkoutSet: (...args: unknown[]) => mockDeleteWorkoutSet(...args),
}));

vi.mock("@/lib/sync/session-sync", () => ({
  syncSessionToSheets: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("@/stores/settings-store", () => ({
  useSettingsStore: vi.fn((selector) =>
    selector({
      weightUnit: "kg" as const,
      weightIncrement: 2.5,
      autoSync: false,
      connectedSheetId: null,
    })
  ),
}));

import { useWorkoutStore } from "@/stores/workout-store";
import SessionPage from "@/app/(app)/workout/session/page";

const makeSession = () => ({
  id: 1,
  programId: 1,
  trainingDayId: 10,
  sessionDate: "2026-02-12",
  startTime: new Date(Date.now() - 15 * 60000).toISOString(),
  isCompleted: false,
  createdAt: "2026-02-12T10:00:00.000Z",
  syncedToSheets: false,
});

const makeExercises = () => [
  {
    exercise: {
      id: 100,
      name: "Bench Press",
      muscleGroup: "Chest",
      isCustom: false,
      createdAt: "",
    },
    programExercise: {
      id: 1,
      trainingDayId: 10,
      exerciseId: 100,
      targetSets: 2,
      exerciseOrder: 0,
    },
    sets: [],
    lastSessionSets: [],
  },
  {
    exercise: {
      id: 101,
      name: "Rows",
      muscleGroup: "Back",
      isCustom: false,
      createdAt: "",
    },
    programExercise: {
      id: 2,
      trainingDayId: 10,
      exerciseId: 101,
      targetSets: 2,
      exerciseOrder: 1,
    },
    sets: [],
    lastSessionSets: [],
  },
];

function setUpStore() {
  useWorkoutStore.setState({
    activeSession: makeSession(),
    selectedDay: {
      id: 10,
      programId: 1,
      dayNumber: 1,
      dayName: "DAY 1",
      dayOrder: 1,
    },
    sessionExercises: makeExercises(),
    currentExerciseIndex: 0,
  });
}

let setIdCounter = 1;

describe("SessionPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    setIdCounter = 1;

    mockGetLastSessionSets.mockResolvedValue([]);
    mockSaveWorkoutSet.mockImplementation(async (set: Record<string, unknown>) => ({
      ...set,
      id: setIdCounter++,
    }));
    mockCompleteWorkoutSession.mockResolvedValue(undefined);
    mockDeleteWorkoutSet.mockResolvedValue(undefined);

    useWorkoutStore.setState({
      activeSession: null,
      selectedDay: null,
      sessionExercises: [],
      selectedExerciseIds: [],
      currentExerciseIndex: 0,
      workoutFlowStep: "day",
      syncStatus: "synced",
    });
  });

  it("redirects to /workout when no active session", () => {
    render(<SessionPage />);
    expect(mockRouterReplace).toHaveBeenCalledWith("/workout");
  });

  it("shows exercise header with name", () => {
    setUpStore();
    render(<SessionPage />);

    expect(screen.getByText("Bench Press")).toBeInTheDocument();
    expect(screen.getByText("Chest")).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();
  });

  it("shows set entry form", () => {
    setUpStore();
    render(<SessionPage />);

    expect(screen.getByText("Set 1 of 2")).toBeInTheDocument();
    expect(screen.getByText("Log Set")).toBeInTheDocument();
  });

  it("Log Set saves and shows in completed list", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByText("Log Set"));

    await waitFor(() => {
      expect(mockSaveWorkoutSet).toHaveBeenCalled();
      expect(screen.getByText("Completed Sets")).toBeInTheDocument();
    });
  });

  it("shows Next Exercise after all target sets are logged", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Log 2 sets (target is 2)
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Set 2 of 2")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Next Exercise")).toBeInTheDocument();
    });
  });

  it("Next Exercise advances to second exercise", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Log 2 sets
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Set 2 of 2")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Next Exercise")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Next Exercise"));

    expect(screen.getByText("Rows")).toBeInTheDocument();
    expect(screen.getByText("Back")).toBeInTheDocument();
    expect(screen.getByText("2/2")).toBeInTheDocument();
  });

  it("Finish Workout shows summary after last exercise", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Log 2 sets for first exercise
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Set 2 of 2")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Next Exercise")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Next Exercise"));

    // Log 2 sets for second exercise
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Set 2 of 2")).toBeInTheDocument();
    });
    await user.click(screen.getByText("Log Set"));
    await waitFor(() => {
      expect(screen.getByText("Finish Workout")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Finish Workout"));

    expect(screen.getByText("Workout Complete")).toBeInTheDocument();
  });

  it("Done navigates home after completing session", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Use Finish Early to get to summary quickly
    await user.click(screen.getByText("Finish Early"));

    expect(screen.getByText("Workout Complete")).toBeInTheDocument();

    await user.click(screen.getByText("Done"));

    await waitFor(() => {
      expect(mockCompleteWorkoutSession).toHaveBeenCalledWith(1);
      expect(mockRouterPush).toHaveBeenCalledWith("/");
    });
  });

  it("delete set removes from list", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByText("Log Set"));

    await waitFor(() => {
      expect(screen.getByText("Completed Sets")).toBeInTheDocument();
    });

    await user.click(screen.getByLabelText("Delete set 1"));

    await waitFor(() => {
      expect(mockDeleteWorkoutSet).toHaveBeenCalledWith(1);
      expect(screen.queryByText("Completed Sets")).not.toBeInTheDocument();
    });
  });
});
