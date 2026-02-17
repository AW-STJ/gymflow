import { db } from "@/lib/db";
import type { SyncQueueItem } from "@/types";

const MAX_RETRIES = 5;

export async function addToSyncQueue(
  item: Omit<SyncQueueItem, "id" | "retryCount" | "createdAt" | "processedAt">
) {
  await db.syncQueue.add({
    ...item,
    retryCount: 0,
    createdAt: new Date().toISOString(),
  });
}

export async function getPendingItems(): Promise<SyncQueueItem[]> {
  return db.syncQueue
    .where("processedAt")
    .equals("")
    .filter((item) => item.retryCount < MAX_RETRIES)
    .toArray();
}

export async function markProcessed(id: number) {
  await db.syncQueue.update(id, {
    processedAt: new Date().toISOString(),
  });
}

export async function markFailed(id: number, error: string) {
  const item = await db.syncQueue.get(id);
  if (item) {
    await db.syncQueue.update(id, {
      retryCount: item.retryCount + 1,
      lastError: error,
    });
  }
}

export async function processSyncQueue(): Promise<{
  processed: number;
  failed: number;
}> {
  const pending = await getPendingItems();
  let processed = 0;
  let failed = 0;

  for (const item of pending) {
    try {
      const response = await fetch("/api/sheets/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      if (response.ok) {
        await markProcessed(item.id!);
        processed++;
      } else {
        const errorText = await response.text();
        await markFailed(item.id!, errorText);
        failed++;
      }
    } catch (error) {
      await markFailed(
        item.id!,
        error instanceof Error ? error.message : "Unknown error"
      );
      failed++;
    }
  }

  return { processed, failed };
}
