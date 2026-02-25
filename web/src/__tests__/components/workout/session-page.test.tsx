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
  mockUpdateWorkoutSet,
  mockGetExercisesForDay,
} = vi.hoisted(() => ({
  mockRouterPush: vi.fn(),
  mockRouterReplace: vi.fn(),
  mockGetLastSessionSets: vi.fn(),
  mockSaveWorkoutSet: vi.fn(),
  mockCompleteWorkoutSession: vi.fn(),
  mockDeleteWorkoutSet: vi.fn(),
  mockUpdateWorkoutSet: vi.fn(),
  mockGetExercisesForDay: vi.fn(),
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
  updateWorkoutSet: (...args: unknown[]) => mockUpdateWorkoutSet(...args),
  getExercisesForDay: (...args: unknown[]) => mockGetExercisesForDay(...args),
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
    targetSets: 2,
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
    targetSets: 2,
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
    expandedExerciseIndex: 0,
    isEditMode: false,
    editingSessionId: null,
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
    mockUpdateWorkoutSet.mockResolvedValue(undefined);
    mockGetExercisesForDay.mockResolvedValue([]);

    useWorkoutStore.setState({
      activeSession: null,
      selectedDay: null,
      sessionExercises: [],
      selectedExerciseIds: [],
      expandedExerciseIndex: null,
      isEditMode: false,
      editingSessionId: null,
      syncStatus: "synced",
    });
  });

  it("redirects to /workout when no active session", () => {
    render(<SessionPage />);
    expect(mockRouterReplace).toHaveBeenCalledWith("/workout");
  });

  it("shows all exercises as accordion cards", () => {
    setUpStore();
    render(<SessionPage />);

    expect(screen.getByText("Bench Press")).toBeInTheDocument();
    expect(screen.getByText("Rows")).toBeInTheDocument();
  });

  it("first exercise expanded by default shows SetLogTable controls", () => {
    setUpStore();
    render(<SessionPage />);

    // First exercise should be expanded with log controls
    expect(screen.getByLabelText("Log set")).toBeInTheDocument();
    expect(screen.getByLabelText("Weight value")).toBeInTheDocument();
    expect(screen.getByLabelText("Reps value")).toBeInTheDocument();
  });

  it("clicking second exercise expands it, collapses first", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Click second exercise trigger
    const secondTrigger = screen.getByTestId("accordion-trigger-1");
    await user.click(secondTrigger);

    // The expanded index should now be 1
    const state = useWorkoutStore.getState();
    expect(state.expandedExerciseIndex).toBe(1);
  });

  it("logging a set saves to DB", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByLabelText("Log set"));

    await waitFor(() => {
      expect(mockSaveWorkoutSet).toHaveBeenCalled();
    });
  });

  it("Finish Workout button appears when >= 1 set logged", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // No Finish Workout button before logging
    expect(screen.queryByText("Finish Workout")).not.toBeInTheDocument();

    await user.click(screen.getByLabelText("Log set"));

    await waitFor(() => {
      expect(screen.getByText("Finish Workout")).toBeInTheDocument();
    });
  });

  it("Finish Workout shows summary", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByLabelText("Log set"));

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

    await user.click(screen.getByLabelText("Log set"));

    await waitFor(() => {
      expect(screen.getByText("Finish Workout")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Finish Workout"));
    expect(screen.getByText("Workout Complete")).toBeInTheDocument();

    await user.click(screen.getByText("Done"));

    await waitFor(() => {
      expect(mockCompleteWorkoutSession).toHaveBeenCalledWith(1);
      expect(mockRouterPush).toHaveBeenCalledWith("/");
    });
  });

  it("tapping exercise in summary returns to hub expanded", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    // Log a set
    await user.click(screen.getByLabelText("Log set"));
    await waitFor(() => {
      expect(screen.getByText("Finish Workout")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Finish Workout"));
    expect(screen.getByText("Workout Complete")).toBeInTheDocument();

    // Click on the Bench Press summary card to go back
    const benchCard = screen.getByText("Bench Press");
    await user.click(benchCard);

    // Should be back to hub, not summary
    expect(screen.queryByText("Workout Complete")).not.toBeInTheDocument();
    // Expanded exercise should be set
    const state = useWorkoutStore.getState();
    expect(state.expandedExerciseIndex).toBe(0);
  });

  it("summary screen shows Log More Exercises button", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByLabelText("Log set"));
    await waitFor(() => {
      expect(screen.getByText("Finish Workout")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Finish Workout"));
    expect(screen.getByText("Workout Complete")).toBeInTheDocument();

    expect(screen.getByText("Log More Exercises")).toBeInTheDocument();

    await user.click(screen.getByText("Log More Exercises"));

    // Should go back to hub (not navigate away)
    expect(screen.queryByText("Workout Complete")).not.toBeInTheDocument();
    expect(screen.getByText("Bench Press")).toBeInTheDocument();
  });

  it("Add Exercise button is visible", () => {
    setUpStore();
    render(<SessionPage />);

    expect(screen.getByText("Add Exercise")).toBeInTheDocument();
  });

  it("delete set in expanded exercise", async () => {
    const user = userEvent.setup();
    setUpStore();
    render(<SessionPage />);

    await user.click(screen.getByLabelText("Log set"));

    await waitFor(() => {
      expect(screen.getByLabelText("Delete set W")).toBeInTheDocument();
    });

    await user.click(screen.getByLabelText("Delete set W"));

    await waitFor(() => {
      expect(mockDeleteWorkoutSet).toHaveBeenCalledWith(1);
    });
  });

  it("shows set progress badge on accordion cards", () => {
    setUpStore();
    render(<SessionPage />);

    const badges = screen.getAllByText("0/2 sets");
    expect(badges).toHaveLength(2);
  });
});
