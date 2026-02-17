import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockSetWeightUnit = vi.fn();
const mockSetWeightIncrement = vi.fn();
const mockSetAutoSync = vi.fn();

let storeState: {
  weightUnit: "kg" | "lbs";
  weightIncrement: number;
  autoSync: boolean;
  setWeightUnit: typeof mockSetWeightUnit;
  setWeightIncrement: typeof mockSetWeightIncrement;
  setAutoSync: typeof mockSetAutoSync;
} = {
  weightUnit: "kg",
  weightIncrement: 2.5,
  autoSync: true,
  setWeightUnit: mockSetWeightUnit,
  setWeightIncrement: mockSetWeightIncrement,
  setAutoSync: mockSetAutoSync,
};

vi.mock("@/stores/settings-store", () => ({
  useSettingsStore: vi.fn((selector) => selector(storeState)),
}));

import { Preferences } from "@/components/settings/preferences";

beforeEach(() => {
  vi.clearAllMocks();
  storeState = {
    weightUnit: "kg" as const,
    weightIncrement: 2.5,
    autoSync: true,
    setWeightUnit: mockSetWeightUnit,
    setWeightIncrement: mockSetWeightIncrement,
    setAutoSync: mockSetAutoSync,
  };
});

describe("Preferences", () => {
  it("renders weight unit, increment, and auto-sync controls", () => {
    render(<Preferences />);

    expect(screen.getByText("Weight Unit")).toBeInTheDocument();
    expect(screen.getByText("kg")).toBeInTheDocument();
    expect(screen.getByText("lbs")).toBeInTheDocument();
    expect(screen.getByText("Weight Increment")).toBeInTheDocument();
    expect(screen.getByText("2.5")).toBeInTheDocument();
    expect(screen.getByText("Auto-sync to Sheets")).toBeInTheDocument();
  });

  it("calls setWeightUnit and resets increment when switching to lbs", async () => {
    const user = userEvent.setup();
    render(<Preferences />);

    await user.click(screen.getByText("lbs"));

    expect(mockSetWeightUnit).toHaveBeenCalledWith("lbs");
    expect(mockSetWeightIncrement).toHaveBeenCalledWith(5);
  });

  it("calls setWeightUnit and resets increment when switching to kg", async () => {
    const user = userEvent.setup();
    storeState.weightUnit = "lbs";
    render(<Preferences />);

    await user.click(screen.getByText("kg"));

    expect(mockSetWeightUnit).toHaveBeenCalledWith("kg");
    expect(mockSetWeightIncrement).toHaveBeenCalledWith(2.5);
  });

  it("calls setWeightIncrement when clicking increment buttons", async () => {
    const user = userEvent.setup();
    render(<Preferences />);

    await user.click(screen.getByText("5"));

    expect(mockSetWeightIncrement).toHaveBeenCalledWith(5);
  });

  it("shows lbs increments when unit is lbs", () => {
    storeState.weightUnit = "lbs";
    render(<Preferences />);

    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("renders auto-sync switch", () => {
    render(<Preferences />);

    const switchEl = screen.getByRole("switch");
    expect(switchEl).toBeInTheDocument();
  });
});
