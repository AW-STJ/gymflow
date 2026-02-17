import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listSpreadsheets, listSheetTabs, readSheetData } from "@/lib/sheets/client";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  try {
    if (action === "list") {
      const files = await listSpreadsheets(session.accessToken);
      return NextResponse.json({ files });
    }

    if (action === "tabs") {
      const spreadsheetId = searchParams.get("spreadsheetId");
      if (!spreadsheetId) {
        return NextResponse.json(
          { error: "Missing spreadsheetId" },
          { status: 400 }
        );
      }
      const tabs = await listSheetTabs(session.accessToken, spreadsheetId);
      return NextResponse.json({ tabs });
    }

    if (action === "read") {
      const spreadsheetId = searchParams.get("spreadsheetId");
      const range = searchParams.get("range");
      if (!spreadsheetId || !range) {
        return NextResponse.json(
          { error: "Missing spreadsheetId or range" },
          { status: 400 }
        );
      }
      const data = await readSheetData(session.accessToken, spreadsheetId, range);
      return NextResponse.json({ data });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Sheets API error:", error);
    return NextResponse.json(
      { error: "Failed to access Google Sheets" },
      { status: 500 }
    );
  }
}
