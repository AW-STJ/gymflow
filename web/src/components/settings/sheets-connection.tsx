"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSettingsStore } from "@/stores/settings-store";
import { clearSheetSelection } from "@/lib/sheets/persist";
import { SheetPicker } from "@/components/settings/sheet-picker";
import { ProgramImport } from "@/components/settings/program-import";
import { syncAllUnsyncedSessions } from "@/lib/sync/session-sync";

export function SheetsConnection() {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const connectedSheetId = useSettingsStore((s) => s.connectedSheetId);
  const connectedSheetName = useSettingsStore((s) => s.connectedSheetName);
  const programImported = useSettingsStore((s) => s.programImported);
  const disconnectSheet = useSettingsStore((s) => s.disconnectSheet);
  const weightUnit = useSettingsStore((s) => s.weightUnit);

  const handleDisconnect = async () => {
    disconnectSheet();
    await clearSheetSelection();
  };

  const handleSyncNow = async () => {
    if (!connectedSheetId) return;
    setIsSyncing(true);
    setSyncResult(null);
    try {
      const result = await syncAllUnsyncedSessions(connectedSheetId, weightUnit);
      if (result.synced === 0 && result.failed === 0) {
        setSyncResult("All sessions already synced");
      } else if (result.failed === 0) {
        setSyncResult(`Synced ${result.synced} session${result.synced > 1 ? "s" : ""}`);
      } else {
        setSyncResult(`Synced ${result.synced}, failed ${result.failed}`);
      }
    } catch {
      setSyncResult("Sync failed");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <>
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">Google Sheets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {connectedSheetId ? (
            <>
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-medium">
                  {connectedSheetName}
                </p>
                <Badge variant="secondary">Connected</Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setIsPickerOpen(true)}
                >
                  Change
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={handleDisconnect}
                >
                  Disconnect
                </Button>
              </div>
              <Button
                variant={programImported ? "outline" : "default"}
                size="sm"
                className="w-full"
                onClick={() => setIsImportOpen(true)}
              >
                {programImported ? "Re-import Program" : "Import Program"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleSyncNow}
                disabled={isSyncing}
              >
                {isSyncing ? "Syncing..." : "Sync Now"}
              </Button>
              {syncResult && (
                <p className="text-center text-xs text-muted-foreground">
                  {syncResult}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                No spreadsheet connected
              </p>
              <Button
                className="w-full"
                size="sm"
                onClick={() => setIsPickerOpen(true)}
              >
                Connect Spreadsheet
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <SheetPicker open={isPickerOpen} onOpenChange={setIsPickerOpen} />
      <ProgramImport open={isImportOpen} onOpenChange={setIsImportOpen} />
    </>
  );
}
