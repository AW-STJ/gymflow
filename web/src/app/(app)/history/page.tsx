"use client";

import { HistoryList } from "@/components/workout/history-list";

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-muted-foreground">
          Your workout history
        </p>
      </header>

      <HistoryList />
    </div>
  );
}
