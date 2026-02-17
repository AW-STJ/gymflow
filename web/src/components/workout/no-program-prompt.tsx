"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function NoProgramPrompt() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">No Program Found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Import your training program from Google Sheets to get started.
        </p>
        <Link href="/settings">
          <Button className="w-full" size="sm">
            Go to Settings
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
