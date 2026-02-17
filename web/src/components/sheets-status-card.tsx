"use client";

import Link from "next/link";
import {
  CheckCircle2Icon,
  LoaderIcon,
  ClockIcon,
  AlertCircleIcon,
} from "lucide-react";
import { useSettingsStore } from "@/stores/settings-store";
import { useWorkoutStore } from "@/stores/workout-store";

export function SheetsStatusCard() {
  const connectedSheetName = useSettingsStore((s) => s.connectedSheetName);
  const syncStatus = useWorkoutStore((s) => s.syncStatus);

  if (!connectedSheetName) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/settings" className="underline underline-offset-4">
          Connect Google Sheets
        </Link>{" "}
        to see your progress
      </p>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <SyncStatusIcon status={syncStatus} />
      <p className="truncate text-sm">
        {syncStatus === "syncing"
          ? "Syncing..."
          : syncStatus === "failed"
            ? "Sync failed"
            : syncStatus === "pending"
              ? "Sync pending"
              : `Synced to ${connectedSheetName}`}
      </p>
    </div>
  );
}

function SyncStatusIcon({ status }: { status: string }) {
  switch (status) {
    case "syncing":
      return <LoaderIcon className="h-4 w-4 shrink-0 animate-spin text-blue-600" />;
    case "failed":
      return <AlertCircleIcon className="h-4 w-4 shrink-0 text-orange-600" />;
    case "pending":
      return <ClockIcon className="h-4 w-4 shrink-0 text-yellow-600" />;
    default:
      return <CheckCircle2Icon className="h-4 w-4 shrink-0 text-green-600" />;
  }
}
