"use client";

import { useEffect, useState, useCallback } from "react";
import { CheckCircle2Icon, ChevronLeftIcon, Loader2Icon } from "lucide-react";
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
import { persistTabSelection } from "@/lib/sheets/persist";
import { parseSheetData } from "@/lib/sheets/parser";
import { importProgramToDb } from "@/lib/sheets/import";
import type { SheetTab } from "@/lib/sheets/client";
import type { ParsedProgram } from "@/types";

interface ProgramImportProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ImportStep = "tabs" | "preview" | "importing" | "done";

export function ProgramImport({ open, onOpenChange }: ProgramImportProps) {
  const [step, setStep] = useState<ImportStep>("tabs");
  const [tabs, setTabs] = useState<SheetTab[]>([]);
  const [selectedTab, setSelectedTab] = useState<string | null>(null);
  const [parsedProgram, setParsedProgram] = useState<ParsedProgram | null>(
    null
  );
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const connectedSheetId = useSettingsStore((s) => s.connectedSheetId);

  const fetchTabs = useCallback(async () => {
    if (!connectedSheetId) return;
    setStatus("loading");
    setErrorMessage("");
    try {
      const res = await fetch(
        `/api/sheets?action=tabs&spreadsheetId=${encodeURIComponent(connectedSheetId)}`
      );
      if (!res.ok) throw new Error("Failed to load tabs");
      const data = await res.json();
      setTabs(data.tabs ?? []);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("Could not load sheet tabs. Please try again.");
    }
  }, [connectedSheetId]);

  useEffect(() => {
    if (open) {
      setStep("tabs");
      setSelectedTab(null);
      setParsedProgram(null);
      setStatus("idle");
      setErrorMessage("");
      fetchTabs();
    }
  }, [open, fetchTabs]);

  const handleNext = async () => {
    if (!selectedTab || !connectedSheetId) return;
    setStep("preview");
    setStatus("loading");
    setErrorMessage("");

    try {
      const range = `'${selectedTab}'!A:A`;
      const res = await fetch(
        `/api/sheets?action=read&spreadsheetId=${encodeURIComponent(connectedSheetId)}&range=${encodeURIComponent(range)}`
      );
      if (!res.ok) throw new Error("Failed to read sheet data");
      const data = await res.json();
      const rows: string[][] = data.data ?? [];
      const parsed = parseSheetData(selectedTab, rows);

      if (parsed.days.length === 0) {
        setStatus("error");
        setErrorMessage(
          "No training days found in this tab. Look for a tab with DAY 1, DAY 2, etc."
        );
        return;
      }

      setParsedProgram(parsed);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("Could not parse sheet data. Please try another tab.");
    }
  };

  const handleImport = async () => {
    if (!parsedProgram || !selectedTab) return;
    setStep("importing");

    try {
      await importProgramToDb(parsedProgram);
      useSettingsStore.getState().setConnectedTab(selectedTab);
      useSettingsStore.getState().setProgramImported(true);
      await persistTabSelection(selectedTab);
      setStep("done");
    } catch {
      setStep("preview");
      setStatus("error");
      setErrorMessage("Failed to import program. Please try again.");
    }
  };

  const handleDone = () => {
    onOpenChange(false);
  };

  const totalExercises = parsedProgram
    ? parsedProgram.days.reduce((sum, d) => sum + d.exercises.length, 0)
    : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[80dvh]">
        {step === "tabs" && (
          <>
            <SheetHeader>
              <SheetTitle>Select Tab</SheetTitle>
              <SheetDescription>
                Choose the sheet tab containing your training program
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-4">
              {status === "loading" && (
                <div className="flex flex-col items-center gap-2 py-8">
                  <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Loading tabs...
                  </p>
                </div>
              )}

              {status === "error" && (
                <div className="flex flex-col items-center gap-3 py-8">
                  <p className="text-center text-sm text-muted-foreground">
                    {errorMessage}
                  </p>
                  <Button variant="outline" size="sm" onClick={fetchTabs}>
                    Try Again
                  </Button>
                </div>
              )}

              {status === "idle" && tabs.length === 0 && (
                <div className="py-8">
                  <p className="text-center text-sm text-muted-foreground">
                    No tabs found in this spreadsheet
                  </p>
                </div>
              )}

              {status === "idle" && tabs.length > 0 && (
                <div className="max-h-[60dvh] space-y-1 overflow-y-auto">
                  {tabs.map((tab) => (
                    <button
                      key={tab.title}
                      type="button"
                      onClick={() => setSelectedTab(tab.title)}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                        selectedTab === tab.title
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {tab.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tab.rowCount} rows
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {status === "idle" && tabs.length > 0 && (
              <SheetFooter>
                <Button
                  className="w-full"
                  size="lg"
                  disabled={!selectedTab}
                  onClick={handleNext}
                >
                  Next
                </Button>
              </SheetFooter>
            )}
          </>
        )}

        {step === "preview" && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep("tabs");
                    setStatus("idle");
                    setErrorMessage("");
                  }}
                  className="rounded-sm p-1 hover:bg-muted"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                Program Preview
              </SheetTitle>
              <SheetDescription>
                Review the parsed structure before importing
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-4">
              {status === "loading" && (
                <div className="flex flex-col items-center gap-2 py-8">
                  <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Parsing program structure...
                  </p>
                </div>
              )}

              {status === "error" && (
                <div className="flex flex-col items-center gap-3 py-8">
                  <p className="text-center text-sm text-muted-foreground">
                    {errorMessage}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStep("tabs");
                      setStatus("idle");
                      setErrorMessage("");
                    }}
                  >
                    Try Another Tab
                  </Button>
                </div>
              )}

              {status === "idle" && parsedProgram && (
                <div className="max-h-[60dvh] space-y-4 overflow-y-auto">
                  <div className="rounded-lg border p-3">
                    <p className="text-sm font-medium">{parsedProgram.tabName}</p>
                    <p className="text-xs text-muted-foreground">
                      {parsedProgram.days.length} days, {totalExercises}{" "}
                      exercise groups
                    </p>
                  </div>

                  {parsedProgram.days.map((day) => (
                    <div key={day.dayNumber} className="space-y-1">
                      <p className="text-sm font-medium">{day.dayLabel}</p>
                      {day.exercises.map((ex, i) => (
                        <div
                          key={i}
                          className="flex items-baseline justify-between pl-3"
                        >
                          <p className="text-sm text-muted-foreground">
                            {ex.muscleGroup}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {ex.variants.length} variant
                            {ex.variants.length !== 1 ? "s" : ""},{" "}
                            {ex.setCount} sets
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {status === "idle" && parsedProgram && (
              <SheetFooter>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleImport}
                >
                  Import Program
                </Button>
              </SheetFooter>
            )}
          </>
        )}

        {step === "importing" && (
          <div className="flex flex-col items-center gap-2 py-12">
            <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Importing program...
            </p>
          </div>
        )}

        {step === "done" && (
          <>
            <div className="flex flex-col items-center gap-3 py-12">
              <CheckCircle2Icon className="h-8 w-8 text-green-600" />
              <p className="text-sm font-medium">Program imported</p>
              <p className="text-xs text-muted-foreground">
                {parsedProgram?.days.length} days, {totalExercises} exercise
                groups
              </p>
            </div>
            <SheetFooter>
              <Button className="w-full" size="lg" onClick={handleDone}>
                Done
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
