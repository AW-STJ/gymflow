"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { TrainingDay } from "@/types";

interface DaySelectorProps {
  trainingDays: TrainingDay[];
  suggestedDayId: number | null;
  onSelectDay: (day: TrainingDay) => void;
}

export function DaySelector({
  trainingDays,
  suggestedDayId,
  onSelectDay,
}: DaySelectorProps) {
  const suggestedDay = trainingDays.find((d) => d.id === suggestedDayId);
  const otherDays = trainingDays.filter((d) => d.id !== suggestedDayId);

  return (
    <div className="space-y-4">
      {suggestedDay && (
        <div>
          <button
            type="button"
            className="w-full text-left"
            onClick={() => onSelectDay(suggestedDay)}
          >
            <Card className="ring-2 ring-primary">
              <CardContent className="py-4">
                <p className="text-sm font-medium">{suggestedDay.dayName}</p>
                <p className="text-xs text-muted-foreground">
                  Suggested based on your last workout
                </p>
              </CardContent>
            </Card>
          </button>
        </div>
      )}

      {otherDays.length > 0 && (
        <div className="space-y-2">
          {suggestedDay && (
            <p className="text-xs font-medium text-muted-foreground">
              Other Days
            </p>
          )}
          {otherDays.map((day) => (
            <button
              key={day.id}
              type="button"
              className="w-full text-left"
              onClick={() => onSelectDay(day)}
            >
              <Card className="transition-colors hover:bg-muted">
                <CardContent className="min-h-11 py-3">
                  <p className="text-sm font-medium">{day.dayName}</p>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}

      {trainingDays.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No training days found
        </p>
      )}
    </div>
  );
}
