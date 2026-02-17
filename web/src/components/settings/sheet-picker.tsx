"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckIcon, Loader2Icon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/stores/settings-store";
import { persistSheetSelection } from "@/lib/sheets/persist";

interface Spreadsheet {
  id: string;
  name: string;
  modifiedTime: string;
}

interface SheetPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString();
}

export function SheetPicker({ open, onOpenChange }: SheetPickerProps) {
  const [spreadsheets, setSpreadsheets] = useState<Spreadsheet[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchSpreadsheets = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await fetch("/api/sheets?action=list");
      if (!res.ok) throw new Error("Failed to load spreadsheets");
      const data = await res.json();
      setSpreadsheets(data.files ?? []);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Could not load your spreadsheets. Check your connection and try again."
      );
    }
  }, []);

  useEffect(() => {
    if (open) {
      setSelectedId(null);
      fetchSpreadsheets();
    } else {
      setStatus("idle");
    }
  }, [open, fetchSpreadsheets]);

  const handleConnect = async () => {
    const sheet = spreadsheets.find((s) => s.id === selectedId);
    if (!sheet) return;

    useSettingsStore.getState().setConnectedSheet(sheet.id, sheet.name);
    await persistSheetSelection(sheet.id, sheet.name);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[80dvh]">
        <SheetHeader>
          <SheetTitle>Select Spreadsheet</SheetTitle>
          <SheetDescription>
            Choose the Google Sheet for your workout data
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {status === "loading" && (
            <div className="flex flex-col items-center gap-2 py-8">
              <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Loading your spreadsheets...
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center gap-3 py-8">
              <p className="text-center text-sm text-muted-foreground">
                {errorMessage}
              </p>
              <Button variant="outline" size="sm" onClick={fetchSpreadsheets}>
                Try Again
              </Button>
            </div>
          )}

          {status === "success" && spreadsheets.length === 0 && (
            <div className="py-8">
              <p className="text-center text-sm text-muted-foreground">
                No spreadsheets found in your Google Drive
              </p>
            </div>
          )}

          {status === "success" && spreadsheets.length > 0 && (
            <div className="max-h-[60dvh] space-y-1 overflow-y-auto">
              {spreadsheets.map((sheet) => (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => setSelectedId(sheet.id)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    selectedId === sheet.id
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{sheet.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(sheet.modifiedTime)}
                    </p>
                  </div>
                  {selectedId === sheet.id && (
                    <CheckIcon className="h-4 w-4 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {status === "success" && spreadsheets.length > 0 && (
          <SheetFooter>
            <Button
              className="w-full"
              size="lg"
              disabled={!selectedId}
              onClick={handleConnect}
            >
              Connect
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
