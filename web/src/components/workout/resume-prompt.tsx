"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { WorkoutSession } from "@/types";

interface ResumePromptProps {
  session: WorkoutSession;
  dayName: string;
  onResume: () => void;
  onDiscard: () => void;
}

export function ResumePrompt({
  session,
  dayName,
  onResume,
  onDiscard,
}: ResumePromptProps) {
  const startTime = session.startTime
    ? new Date(session.startTime).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Active Workout</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium">{dayName}</p>
          {startTime && (
            <p className="text-xs text-muted-foreground">
              Started at {startTime}
            </p>
          )}
        </div>
        <Button className="h-14 w-full text-lg" size="lg" onClick={onResume}>
          Resume Workout
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          onClick={onDiscard}
        >
          Discard Session
        </Button>
      </CardContent>
    </Card>
  );
}
