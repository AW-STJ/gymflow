import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const {
  mockGetActiveProgram,
  mockGetActiveSession,
  mockGetTrainingDaysForProgram,
  mockGetExercisesForDay,
  mockSuggestNextDay,
  mockCreateWorkoutSession,
  mockRouterPush,
  mockRouterReplace,
} = vi.hoisted(() => ({
  mockGetActiveProgram: vi.fn(),
  mockGetActiveSession: vi.fn(),
  mockGetTrainingDaysForProgram: vi.fn(),
  mockGetExercisesForDay: vi.fn(),
  mockSuggestNextDay: vi.fn(),
  mockCreateWorkoutSession: vi.fn(),
  mockRouterPush: vi.fn(),
  mockRouterReplace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockRouterPush,
    replace: mockRouterReplace,
  }),
}));

// Mock useLiveQuery to call the querier synchronously and return the result
vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: (querier: () => unknown) => {
    try {
      const result = querier();
      // If it returns a promise, we need to handle it
      if (result && typeof (result as Promise<unknown>).then === "function") {
        // For tests, our mocks return resolved values, so we extract them
        // by making the mock return the value directly in the querier
        return undefined; // still loading
      }
      return result;
    } catch {
      return undefined;
    }
  },
}));

vi.mock("@/lib/db/queries", () => ({
  getActiveProgram: () => mockGetActiveProgram(),
  getTrainingDaysForProgram: (...args: unknown[]) =>
    mockGetTrainingDaysForProgram(...args),
  getExercisesForDay: (...args: unknown[]) =>
    mockGetExercisesForDay(...args),
  getActiveSession: () => mockGetActiveSession(),
  suggestNextDay: (...args: unknown[]) => mockSuggestNextDay(...args),
  createWorkoutSession: (...args: unknown[]) =>
    mockCreateWorkoutSession(...args),
}));

vi.mock("@/lib/db", () => ({
  db: {
    workoutSessions: {
      update: vi.fn(),
    },
  },
}));

import { useWorkoutStore } from "@/stores/workout-store";
import WorkoutPage from "@/app/(app)/workout/page";

// Override useLiveQuery to return synchronous values for our tests
// The default mock returns undefined (loading). We need to make queries return values directly.
// We'll re-mock useLiveQuery to be synchronous with our mock return values.
vi.mock("dexie-react-hooks", () => ({
  useLiveQuery: (querier: () => unknown, deps?: unknown[]) => {
    // Call the querier and if our mock returns a non-promise value, use it directly
    const result = querier();
    // Our mocks return plain values (not promises) for test purposes
    return result;
  },
}));

const mockDays = [
  { id: 10, programId: 1, dayNumber: 1, dayName: "DAY 1", dayOrder: 1 },
  { id: 11, programId: 1, dayNumber: 2, dayName: "DAY 2", dayOrder: 2 },
];

const mockExercises = [
  {
    exercise: { id: 100, name: "Bench Press", muscleGroup: "Chest", isCustom: false, createdAt: "" },
    programExercise: { id: 1, trainingDayId: 10, exerciseId: 100, targetSets: 3, exerciseOrder: 0 },
  },
  {
    exercise: { id: 101, name: "Rows", muscleGroup: "Back", isCustom: false, createdAt: "" },
    programExercise: { id: 2, trainingDayId: 10, exerciseId: 101, targetSets: 4, exerciseOrder: 1 },
  },
  {
    exercise: { id: 102, name: "Curls", muscleGroup: "Biceps", isCustom: false, createdAt: "" },
    programExercise: { id: 3, trainingDayId: 10, exerciseId: 102, targetSets: 3, exerciseOrder: 2 },
  },
];

describe("WorkoutPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useWorkoutStore.setState({
      activeSession: null,
      selectedDay: null,
      sessionExercises: [],
      selectedExerciseIds: [],
      currentExerciseIndex: 0,
      workoutFlowStep: "day",
      syncStatus: "synced",
    });

    // Default: no program, no session
    mockGetActiveProgram.mockReturnValue(null);
    mockGetActiveSession.mockReturnValue(undefined);
    mockGetTrainingDaysForProgram.mockReturnValue([]);
    mockGetExercisesForDay.mockReturnValue([]);
    mockSuggestNextDay.mockReturnValue(null);
  });

  it("shows NoProgramPrompt when no active program", () => {
    mockGetActiveProgram.mockReturnValue(null);

    render(<WorkoutPage />);

    expect(screen.getByText("No Program Found")).toBeInTheDocument();
    expect(screen.getByText("Go to Settings")).toBeInTheDocument();
  });

  it("shows ResumePrompt when active session exists", () => {
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetActiveSession.mockReturnValue({
      id: 1,
      programId: 1,
      trainingDayId: 10,
      isCompleted: false,
      startTime: "2026-02-10T09:00:00.000Z",
    });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);

    render(<WorkoutPage />);

    expect(screen.getByText("Active Workout")).toBeInTheDocument();
    expect(screen.getByText("DAY 1")).toBeInTheDocument();
    expect(screen.getByText("Resume Workout")).toBeInTheDocument();
    expect(screen.getByText("Discard Session")).toBeInTheDocument();
  });

  it("shows day selector with training days", () => {
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);
    mockSuggestNextDay.mockReturnValue(mockDays[0]);

    render(<WorkoutPage />);

    expect(screen.getByText("DAY 1")).toBeInTheDocument();
    expect(screen.getByText("DAY 2")).toBeInTheDocument();
    expect(
      screen.getByText("Suggested based on your last workout")
    ).toBeInTheDocument();
  });

  it("shows exercise selector after selecting a day", async () => {
    const user = userEvent.setup();
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);
    mockSuggestNextDay.mockReturnValue(null);
    mockGetExercisesForDay.mockReturnValue(mockExercises);

    render(<WorkoutPage />);

    await user.click(screen.getByText("DAY 1"));

    expect(screen.getByText("Bench Press")).toBeInTheDocument();
    expect(screen.getByText("Rows")).toBeInTheDocument();
    expect(screen.getByText("Curls")).toBeInTheDocument();
    expect(screen.getByText("Selected: 0/2")).toBeInTheDocument();
  });

  it("Continue button disabled until 2 exercises selected", async () => {
    const user = userEvent.setup();
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);
    mockSuggestNextDay.mockReturnValue(null);
    mockGetExercisesForDay.mockReturnValue(mockExercises);

    render(<WorkoutPage />);

    await user.click(screen.getByText("DAY 1"));

    expect(screen.getByText("Continue")).toBeDisabled();

    await user.click(screen.getByText("Bench Press"));
    expect(screen.getByText("Selected: 1/2")).toBeInTheDocument();
    expect(screen.getByText("Continue")).toBeDisabled();

    await user.click(screen.getByText("Rows"));
    expect(screen.getByText("Selected: 2/2")).toBeInTheDocument();
    expect(screen.getByText("Continue")).not.toBeDisabled();
  });

  it("Continue creates session and navigates", async () => {
    const user = userEvent.setup();
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);
    mockSuggestNextDay.mockReturnValue(null);
    mockGetExercisesForDay.mockReturnValue(mockExercises);
    mockCreateWorkoutSession.mockResolvedValue({
      id: 5,
      programId: 1,
      trainingDayId: 10,
      isCompleted: false,
    });

    render(<WorkoutPage />);

    await user.click(screen.getByText("DAY 1"));
    await user.click(screen.getByText("Bench Press"));
    await user.click(screen.getByText("Rows"));
    await user.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(mockCreateWorkoutSession).toHaveBeenCalledWith(1, 10);
      expect(mockRouterPush).toHaveBeenCalledWith("/workout/session");
    });

    const state = useWorkoutStore.getState();
    expect(state.activeSession).toBeDefined();
    expect(state.sessionExercises).toHaveLength(2);
  });

  it("Back button returns to day selection", async () => {
    const user = userEvent.setup();
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);
    mockSuggestNextDay.mockReturnValue(null);
    mockGetExercisesForDay.mockReturnValue(mockExercises);

    render(<WorkoutPage />);

    await user.click(screen.getByText("DAY 1"));
    expect(screen.getByText("Bench Press")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByText("DAY 1")).toBeInTheDocument();
    expect(screen.getByText("DAY 2")).toBeInTheDocument();
  });

  it("Resume navigates to session page", async () => {
    const user = userEvent.setup();
    mockGetActiveProgram.mockReturnValue({ id: 1, name: "Test", isActive: true });
    mockGetActiveSession.mockReturnValue({
      id: 1,
      programId: 1,
      trainingDayId: 10,
      isCompleted: false,
    });
    mockGetTrainingDaysForProgram.mockReturnValue(mockDays);

    render(<WorkoutPage />);

    await user.click(screen.getByText("Resume Workout"));

    expect(mockRouterPush).toHaveBeenCalledWith("/workout/session");
  });
});
