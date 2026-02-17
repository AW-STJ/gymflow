import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SheetPicker } from "@/components/settings/sheet-picker";

// Mock the Sheet UI to render children directly (avoids portal issues in jsdom)
vi.mock("@/components/ui/sheet", () => ({
  Sheet: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div data-testid="sheet">{children}</div> : null,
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

vi.mock("@/lib/sheets/persist", () => ({
  persistSheetSelection: vi.fn(),
}));

import { useSettingsStore } from "@/stores/settings-store";
import { persistSheetSelection } from "@/lib/sheets/persist";

const mockFiles = [
  { id: "sheet-1", name: "Workout Log 2026", modifiedTime: "2026-02-10T10:00:00Z" },
  { id: "sheet-2", name: "Old Program", modifiedTime: "2025-06-15T08:00:00Z" },
];

describe("SheetPicker", () => {
  const onOpenChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSettingsStore.setState({
      connectedSheetId: null,
      connectedSheetName: null,
    });
    global.fetch = vi.fn();
  });

  it("renders nothing when closed", () => {
    render(<SheetPicker open={false} onOpenChange={onOpenChange} />);
    expect(screen.queryByTestId("sheet")).not.toBeInTheDocument();
  });

  it("shows loading state when opened", () => {
    vi.mocked(global.fetch).mockReturnValue(new Promise(() => {})); // never resolves
    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);
    expect(screen.getByText("Loading your spreadsheets...")).toBeInTheDocument();
  });

  it("displays list of spreadsheets after successful fetch", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ files: mockFiles }),
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Workout Log 2026")).toBeInTheDocument();
      expect(screen.getByText("Old Program")).toBeInTheDocument();
    });
  });

  it("shows error state when fetch fails", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(
        screen.getByText(/Could not load your spreadsheets/)
      ).toBeInTheDocument();
      expect(screen.getByText("Try Again")).toBeInTheDocument();
    });
  });

  it("shows empty state when no spreadsheets returned", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ files: [] }),
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(
        screen.getByText("No spreadsheets found in your Google Drive")
      ).toBeInTheDocument();
    });
  });

  it("Connect button is disabled when nothing selected", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ files: mockFiles }),
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Connect")).toBeDisabled();
    });
  });

  it("selecting a spreadsheet enables the Connect button", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ files: mockFiles }),
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Workout Log 2026")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Workout Log 2026"));
    expect(screen.getByText("Connect")).toBeEnabled();
  });

  it("clicking Connect calls setConnectedSheet, persists, and closes", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ files: mockFiles }),
    } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Workout Log 2026")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Workout Log 2026"));
    await user.click(screen.getByText("Connect"));

    const state = useSettingsStore.getState();
    expect(state.connectedSheetId).toBe("sheet-1");
    expect(state.connectedSheetName).toBe("Workout Log 2026");
    expect(persistSheetSelection).toHaveBeenCalledWith(
      "sheet-1",
      "Workout Log 2026"
    );
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Try Again button refetches the list", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch)
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ files: mockFiles }),
      } as Response);

    render(<SheetPicker open={true} onOpenChange={onOpenChange} />);

    await waitFor(() => {
      expect(screen.getByText("Try Again")).toBeInTheDocument();
    });

    await user.click(screen.getByText("Try Again"));

    await waitFor(() => {
      expect(screen.getByText("Workout Log 2026")).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
