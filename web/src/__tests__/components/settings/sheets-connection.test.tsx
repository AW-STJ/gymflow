import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SheetsConnection } from "@/components/settings/sheets-connection";
import { useSettingsStore } from "@/stores/settings-store";

// Mock SheetPicker to avoid rendering the full bottom drawer
vi.mock("@/components/settings/sheet-picker", () => ({
  SheetPicker: ({
    open,
    onOpenChange,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }) =>
    open ? (
      <div data-testid="sheet-picker">
        <button onClick={() => onOpenChange(false)}>Close Picker</button>
      </div>
    ) : null,
}));

vi.mock("@/components/settings/program-import", () => ({
  ProgramImport: ({
    open,
    onOpenChange,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }) =>
    open ? (
      <div data-testid="program-import">
        <button onClick={() => onOpenChange(false)}>Close Import</button>
      </div>
    ) : null,
}));

vi.mock("@/lib/sheets/persist", () => ({
  clearSheetSelection: vi.fn(),
}));

vi.mock("@/lib/sync/session-sync", () => ({
  syncAllUnsyncedSessions: vi.fn().mockResolvedValue({ synced: 0, failed: 0 }),
}));

describe("SheetsConnection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("shows 'Connect Spreadsheet' button when not connected", () => {
    useSettingsStore.setState({
      connectedSheetId: null,
      connectedSheetName: null,
    });

    render(<SheetsConnection />);

    expect(screen.getByText("No spreadsheet connected")).toBeInTheDocument();
    expect(screen.getByText("Connect Spreadsheet")).toBeInTheDocument();
  });

  it("shows sheet name and Connected badge when connected", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "My Workout Log",
    });

    render(<SheetsConnection />);

    expect(screen.getByText("My Workout Log")).toBeInTheDocument();
    expect(screen.getByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("Change")).toBeInTheDocument();
    expect(screen.getByText("Disconnect")).toBeInTheDocument();
  });

  it("clicking 'Connect Spreadsheet' opens the sheet picker", async () => {
    const user = userEvent.setup();
    useSettingsStore.setState({
      connectedSheetId: null,
      connectedSheetName: null,
    });

    render(<SheetsConnection />);

    expect(screen.queryByTestId("sheet-picker")).not.toBeInTheDocument();
    await user.click(screen.getByText("Connect Spreadsheet"));
    expect(screen.getByTestId("sheet-picker")).toBeInTheDocument();
  });

  it("clicking 'Change' opens the sheet picker", async () => {
    const user = userEvent.setup();
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "Log",
    });

    render(<SheetsConnection />);

    await user.click(screen.getByText("Change"));
    expect(screen.getByTestId("sheet-picker")).toBeInTheDocument();
  });

  it("shows 'Import Program' button when connected but not imported", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "Log",
      programImported: false,
    });

    render(<SheetsConnection />);

    expect(screen.getByText("Import Program")).toBeInTheDocument();
  });

  it("shows 'Re-import Program' button when already imported", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "Log",
      programImported: true,
    });

    render(<SheetsConnection />);

    expect(screen.getByText("Re-import Program")).toBeInTheDocument();
  });

  it("clicking 'Import Program' opens the program import drawer", async () => {
    const user = userEvent.setup();
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "Log",
      programImported: false,
    });

    render(<SheetsConnection />);

    expect(screen.queryByTestId("program-import")).not.toBeInTheDocument();
    await user.click(screen.getByText("Import Program"));
    expect(screen.getByTestId("program-import")).toBeInTheDocument();
  });

  it("clicking 'Disconnect' clears the connection", async () => {
    const user = userEvent.setup();
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "Log",
    });

    render(<SheetsConnection />);
    await user.click(screen.getByText("Disconnect"));

    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBeNull();
    expect(state.connectedSheetName).toBeNull();
  });
});
