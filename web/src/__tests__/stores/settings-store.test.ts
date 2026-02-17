import { describe, it, expect, beforeEach } from "vitest";
import { useSettingsStore } from "@/stores/settings-store";

describe("useSettingsStore - sheet connection", () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState({
      connectedSheetId: null,
      connectedSheetName: null,
      weightUnit: "kg",
      weightIncrement: 2.5,
      autoSync: true,
    });
  });

  it("has null sheet id and name by default", () => {
    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBeNull();
    expect(state.connectedSheetName).toBeNull();
  });

  it("setConnectedSheet sets both id and name", () => {
    useSettingsStore.getState().setConnectedSheet("sheet-123", "My Workouts");
    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBe("sheet-123");
    expect(state.connectedSheetName).toBe("My Workouts");
  });

  it("disconnectSheet clears id and name", () => {
    useSettingsStore.getState().setConnectedSheet("sheet-123", "My Workouts");
    useSettingsStore.getState().disconnectSheet();
    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBeNull();
    expect(state.connectedSheetName).toBeNull();
  });

  it("setConnectedSheet overwrites previous selection", () => {
    useSettingsStore.getState().setConnectedSheet("sheet-1", "Old Sheet");
    useSettingsStore.getState().setConnectedSheet("sheet-2", "New Sheet");
    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBe("sheet-2");
    expect(state.connectedSheetName).toBe("New Sheet");
  });

  it("does not affect other settings", () => {
    useSettingsStore.getState().setWeightUnit("lbs");
    useSettingsStore.getState().setConnectedSheet("sheet-1", "Test");
    const state = useSettingsStore.getState();
    expect(state.weightUnit).toBe("lbs");
    expect(state.weightIncrement).toBe(2.5);
    expect(state.autoSync).toBe(true);
  });
});
