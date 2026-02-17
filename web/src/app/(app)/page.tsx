import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SheetsStatusCard } from "@/components/sheets-status-card";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">GymFlow</h1>
        <p className="text-sm text-muted-foreground">
          Micro-Session Workout Tracker
        </p>
      </header>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <Link href="/workout">
            <Button className="h-14 w-full text-lg" size="lg">
              Start Workout
            </Button>
          </Link>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Next: Set up your program to get started
          </p>
        </CardContent>
      </Card>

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
