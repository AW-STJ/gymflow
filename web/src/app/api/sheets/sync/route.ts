import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  appendToSheet,
  createSheetTab,
  listSheetTabs,
  readSheetData,
} from "@/lib/sheets/client";
import { SHEET_HEADER_ROW } from "@/lib/sync/formatter";

const DEFAULT_TAB_NAME = "GymFlow Log";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { spreadsheetId, values, tabName } = body;

    if (!spreadsheetId || !values || !Array.isArray(values)) {
      return NextResponse.json(
        { error: "Missing spreadsheetId or values" },
        { status: 400 }
      );
    }

    const sheetTabName = tabName || DEFAULT_TAB_NAME;

    // Ensure the tab exists
    const tabs = await listSheetTabs(session.accessToken, spreadsheetId);
    const tabExists = tabs.some((t) => t.title === sheetTabName);

    if (!tabExists) {
      await createSheetTab(session.accessToken, spreadsheetId, sheetTabName);
      // Write header row to new tab
      await appendToSheet(
        session.accessToken,
        spreadsheetId,
        `'${sheetTabName}'!A1`,
        [SHEET_HEADER_ROW]
      );
    } else {
      // Check if header row exists
      const existing = await readSheetData(
        session.accessToken,
        spreadsheetId,
        `'${sheetTabName}'!A1:H1`
      );
      if (existing.length === 0) {
        await appendToSheet(
          session.accessToken,
          spreadsheetId,
          `'${sheetTabName}'!A1`,
          [SHEET_HEADER_ROW]
        );
      }
    }

    // Append workout data rows
    const result = await appendToSheet(
      session.accessToken,
      spreadsheetId,
      `'${sheetTabName}'!A:H`,
      values
    );

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error("Sheets sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync to Google Sheets" },
      { status: 500 }
    );
  }
}
