"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
import { useSettingsStore } from "@/stores/settings-store";
import { getCompletedSessions, getTrainingDayById } from "@/lib/db/queries";
import { SessionDetail } from "./session-detail";
import type { WorkoutSession, TrainingDay } from "@/types";
import { useEffect } from "react";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function SessionCard({ session }: { session: WorkoutSession }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dayName, setDayName] = useState<string>("");
  const weightUnit = useSettingsStore((s) => s.weightUnit);

  useEffect(() => {
    getTrainingDayById(session.trainingDayId).then((day) => {
      setDayName(day?.dayName ?? "Workout");
    });
  }, [session.trainingDayId]);

  return (
    <Card>
      <CardContent className="p-4">
        <button
          className="flex w-full items-center gap-3 text-left"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? (
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">
                {formatDate(session.sessionDate)}
              </p>
              <Badge
                variant={session.syncedToSheets ? "secondary" : "outline"}
                className="shrink-0 text-xs"
              >
                {session.syncedToSheets ? "Synced" : "Pending"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{dayName}</p>
          </div>
        </button>

        <SessionDetail
          sessionId={session.id!}
          isOpen={isOpen}
          weightUnit={weightUnit}
          startTime={session.startTime}
          endTime={session.endTime}
        />
      </CardContent>
    </Card>
  );
}

export function HistoryList() {
  const sessions = useLiveQuery(() => getCompletedSessions());

  if (sessions === undefined) {
    return (
      <p className="text-center text-sm text-muted-foreground">Loading...</p>
    );
  }

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-sm text-muted-foreground">
            No workouts logged yet. Start your first workout to see history
            here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
}
