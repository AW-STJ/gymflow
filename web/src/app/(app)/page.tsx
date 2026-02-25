"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SheetsStatusCard } from "@/components/sheets-status-card";
import {
  getActiveProgram,
  getTrainingDaysForProgram,
  getActiveSession,
  suggestNextDay,
} from "@/lib/db/queries";
import { NoProgramPrompt } from "@/components/workout/no-program-prompt";
import { ResumePrompt } from "@/components/workout/resume-prompt";
import { useWorkoutStore } from "@/stores/workout-store";
import { db } from "@/lib/db";
import { useRouter } from "next/navigation";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function HomePage() {
  const router = useRouter();
  const { setActiveSession, reset } = useWorkoutStore();

  const now = new Date();
  const dayOfWeek = DAY_NAMES[now.getDay()];
  const fullDate = `${MONTH_NAMES[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  const activeProgram = useLiveQuery(() => getActiveProgram());
  const activeSession = useLiveQuery(() => getActiveSession());

  const trainingDays = useLiveQuery(
    () =>
      activeProgram?.id
        ? getTrainingDaysForProgram(activeProgram.id)
        : Promise.resolve([]),
    [activeProgram?.id]
  );

  const suggestedDay = useLiveQuery(
    () =>
      activeProgram?.id && trainingDays && trainingDays.length > 0
        ? suggestNextDay(activeProgram.id, trainingDays)
        : Promise.resolve(null),
    [activeProgram?.id, trainingDays]
  );

  const handleResume = () => {
    if (activeSession) {
      setActiveSession(activeSession);
    }
    router.push("/workout/session");
  };

  const handleDiscard = async () => {
    if (activeSession?.id) {
      await db.workoutSessions.update(activeSession.id, {
        isCompleted: true,
      });
    }
    reset();
  };

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      {/* Date hero */}
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold">{dayOfWeek}</h1>
        <p className="text-sm text-muted-foreground">{fullDate}</p>
      </header>

      {/* Main action card */}
      {activeSession ? (
        <div className="mb-6">
          <ResumePrompt
            session={activeSession}
            dayName={
              trainingDays?.find((d) => d.id === activeSession.trainingDayId)
                ?.dayName ?? "Workout"
            }
            onResume={handleResume}
            onDiscard={handleDiscard}
          />
        </div>
      ) : !activeProgram ? (
        <div className="mb-6">
          <NoProgramPrompt />
        </div>
      ) : (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <Link href="/workout">
              <Button className="h-14 w-full text-lg" size="lg">
                {suggestedDay
                  ? `Start Session ${suggestedDay.dayNumber}`
                  : "Start Workout"}
              </Button>
            </Link>
            {suggestedDay && (
              <p className="mt-3 text-center text-sm text-muted-foreground">
                Next up based on your last session
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">This Week</CardTitle>
        </CardHeader>
        <CardContent>
          <SheetsStatusCard />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent PRs</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Start logging workouts to track personal records
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
