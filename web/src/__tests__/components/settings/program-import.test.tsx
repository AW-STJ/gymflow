import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProgramImport } from "@/components/settings/program-import";

vi.mock("@/components/ui/sheet", () => ({
  Sheet: ({
    children,
    open,
  }: {
    children: React.ReactNode;
    open: boolean;
  }) => (open ? <div data-testid="sheet">{children}</div> : null),
  SheetContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SheetHeader: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SheetTitle: ({ children }: { children: React.ReactNode }) => (
    <h2>{children}</h2>
  ),
  SheetDescription: ({ children }: { children: React.ReactNode }) => (
    <p>{children}</p>
  ),
  SheetFooter: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

const mockImportProgramToDb = vi.fn();
vi.mock("@/lib/sheets/import", () => ({
  importProgramToDb: (...args: unknown[]) => mockImportProgramToDb(...args),
}));

vi.mock("@/lib/sheets/persist", () => ({
  persistTabSelection: vi.fn(),
}));

import { useSettingsStore } from "@/stores/settings-store";

const mockTabs = [
  { title: "2025 2x Daily", index: 0, rowCount: 200, columnCount: 94 },
  { title: "2024 Nov", index: 1, rowCount: 100, columnCount: 30 },
];

// Minimal sheet data that will parse to 1 day with 1 exercise
const mockSheetData = [
  ["DAY 1"],
  ["Shoulders\nSeated DB Press\nCable Press", "", "50", "12"],
  ["", "", "55", "10"],
  ["", "", "55", "8"],
];

describe("ProgramImport", () => {
  const onOpenChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSettingsStore.setState({
      connectedSheetId: "sheet-abc",
      connectedSheetName: "My Workouts",
      connectedTabName: null,
      programImported: false,
    });
    global.fetch = vi.fn();
    mockImportProgramToDb.mockResolvedValue(1);
  });

  it("renders nothing when closed", () => {
    render(<ProgramImport open={false} onOpenChange={onOpenChange} />);
    expect(screen.queryByTestId("sheet")).not.toBeInTheDocument();
  });

  it("shows loading state when opened", () => {
    vi.mocked(global.fetch).mockReturnValue(new Promise(() => {}));
    render(<ProgramImport open={true} onOpenChange={onOpenChange} />);
    expect(screen.getByText("Loading tabs...")).toBeInTheDocument();
  });

  it("displays list of tabs after fetch", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ tabs: mockTabs }),
    } as Response);

    render(<ProgramImport open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("2025 2x Daily")).toBeInTheDocument();
      expect(screen.getByText("2024 Nov")).toBeInTheDocument();
    });
  });

  it("Next button is disabled until a tab is selected", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ tabs: mockTabs }),
    } as Response);

    render(<ProgramImport open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Next")).toBeDisabled();
    });
  });

  it("shows preview after selecting a tab and clicking Next", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ tabs: mockTabs }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockSheetData }),
      } as Response);

    render(<ProgramImport open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("2025 2x Daily")).toBeInTheDocument();
    });

    await user.click(screen.getByText("2025 2x Daily"));
    await user.click(screen.getByText("Next"));

    await waitFor(() => {
      expect(screen.getByText("DAY 1")).toBeInTheDocument();
      expect(screen.getByText("Shoulders")).toBeInTheDocument();
      expect(screen.getByText("Import Program")).toBeInTheDocument();
    });
  });

  it("imports program and shows success", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ tabs: mockTabs }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockSheetData }),
      } as Response);

    render(<ProgramImport open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("2025 2x Daily")).toBeInTheDocument();
    });

    await user.click(screen.getByText("2025 2x Daily"));
    await user.click(screen.getByText("Next"));

    await waitFor(() => {
      expect(screen.getByText("Import Program")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Import Program"));

    await waitFor(() => {
      expect(screen.getByText("Program imported")).toBeInTheDocument();
    });

    expect(mockImportProgramToDb).toHaveBeenCalledOnce();

    const state = useSettingsStore.getState();
    expect(state.connectedTabName).toBe("2025 2x Daily");
    expect(state.programImported).toBe(true);
  });
});
