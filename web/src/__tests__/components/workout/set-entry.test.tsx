import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockSettingsState: { weightUnit: string; weightIncrement: number } = {
  weightUnit: "kg",
  weightIncrement: 2.5,
};

vi.mock("@/stores/settings-store", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  useSettingsStore: vi.fn((selector: any) => selector(mockSettingsState)),
}));

import { SetEntry } from "@/components/workout/set-entry";
import { useSettingsStore } from "@/stores/settings-store";

describe("SetEntry", () => {
  const defaultProps = {
    setNumber: 1,
    targetSets: 3,
    defaultWeight: 50,
    defaultReps: 10,
    onLogSet: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSettingsState.weightUnit = "kg";
    mockSettingsState.weightIncrement = 2.5;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.mocked(useSettingsStore).mockImplementation((selector: any) =>
      selector(mockSettingsState)
    );
  });

  it("shows pre-filled defaults", () => {
    render(<SetEntry {...defaultProps} />);

    expect(screen.getByText("Set 1 of 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Weight value")).toHaveTextContent("50");
  });

  it("increments weight by weightIncrement", async () => {
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} />);

    await user.click(screen.getByLabelText("Increase weight"));

    expect(screen.getByLabelText("Weight value")).toHaveTextContent("52.5");
  });

  it("decrements weight by weightIncrement", async () => {
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} />);

    await user.click(screen.getByLabelText("Decrease weight"));

    expect(screen.getByLabelText("Weight value")).toHaveTextContent("47.5");
  });

  it("does not go below 0 weight", async () => {
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} defaultWeight={0} />);

    await user.click(screen.getByLabelText("Decrease weight"));

    expect(screen.getByLabelText("Weight value")).toHaveTextContent("0");
  });

  it("increments and decrements reps", async () => {
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} />);

    await user.click(screen.getByLabelText("Increase reps"));
    expect(screen.getByLabelText("Reps value")).toHaveTextContent("11");

    await user.click(screen.getByLabelText("Decrease reps"));
    expect(screen.getByLabelText("Reps value")).toHaveTextContent("10");
  });

  it("quick reps buttons set value", async () => {
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "12" }));

    expect(screen.getByLabelText("Reps value")).toHaveTextContent("12");
  });

  it("Log Set calls onLogSet with kg values", async () => {
    const onLogSet = vi.fn();
    const user = userEvent.setup();
    render(<SetEntry {...defaultProps} onLogSet={onLogSet} />);

    await user.click(screen.getByText("Log Set"));

    expect(onLogSet).toHaveBeenCalledWith(50, 10);
  });

  it("shows weight in lbs when unit is lbs", () => {
    mockSettingsState.weightUnit = "lbs";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.mocked(useSettingsStore).mockImplementation((selector: any) =>
      selector(mockSettingsState)
    );

    render(<SetEntry {...defaultProps} defaultWeight={50} />);

    expect(screen.getByText("Weight (lbs)")).toBeInTheDocument();
    expect(screen.getByLabelText("Weight value")).toHaveTextContent("110");
  });
});
