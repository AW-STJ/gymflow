"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { googleSignIn } from "@/app/login/actions";

export function LoginCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">GymFlow</CardTitle>
        <p className="text-sm text-muted-foreground">
          Micro-Session Workout Tracker
        </p>
      </CardHeader>
      <CardContent>
        <form action={googleSignIn}>
          <Button className="w-full" size="lg" type="submit">
            Sign in with Google
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Sign in to sync your workouts with Google Sheets
        </p>
      </CardContent>
    </Card>
  );
}
