import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { SheetsStatusCard } from "@/components/sheets-status-card";
import { useSettingsStore } from "@/stores/settings-store";
import { useWorkoutStore } from "@/stores/workout-store";

// Mock next/link to render a plain anchor
vi.mock("next/link", () => ({
  default: ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));

describe("SheetsStatusCard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows connect prompt with link when no sheet connected", () => {
    useSettingsStore.setState({
      connectedSheetId: null,
      connectedSheetName: null,
    });

    render(<SheetsStatusCard />);

    const link = screen.getByText("Connect Google Sheets");
    expect(link).toBeInTheDocument();
    expect(link.closest("a")).toHaveAttribute("href", "/settings");
  });

  it("shows synced status with sheet name when sheet is connected", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "My Workout Log",
    });
    useWorkoutStore.setState({ syncStatus: "synced" });

    render(<SheetsStatusCard />);

    expect(screen.getByText("Synced to My Workout Log")).toBeInTheDocument();
    expect(
      screen.queryByText("Connect Google Sheets")
    ).not.toBeInTheDocument();
  });

  it("shows syncing status", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "My Workout Log",
    });
    useWorkoutStore.setState({ syncStatus: "syncing" });

    render(<SheetsStatusCard />);

    expect(screen.getByText("Syncing...")).toBeInTheDocument();
  });

  it("shows failed status", () => {
    useSettingsStore.setState({
      connectedSheetId: "sheet-1",
      connectedSheetName: "My Workout Log",
    });
    useWorkoutStore.setState({ syncStatus: "failed" });

    render(<SheetsStatusCard />);

    expect(screen.getByText("Sync failed")).toBeInTheDocument();
  });
});
