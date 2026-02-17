// Google Sheets API helpers (called from API routes, server-side only)

import { google } from "googleapis";

export function getSheetsClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  return google.sheets({ version: "v4", auth });
}

export function getDriveClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  return google.drive({ version: "v3", auth });
}

export interface SheetTab {
  title: string;
  index: number;
  rowCount: number;
  columnCount: number;
}

export async function listSheetTabs(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetTab[]> {
  const sheets = getSheetsClient(accessToken);
  const response = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties",
  });
  const sheetsList = response.data.sheets || [];
  return sheetsList.map((s) => ({
    title: s.properties?.title ?? "",
    index: s.properties?.index ?? 0,
    rowCount: s.properties?.gridProperties?.rowCount ?? 0,
    columnCount: s.properties?.gridProperties?.columnCount ?? 0,
  }));
}

export async function listSpreadsheets(accessToken: string) {
  const drive = getDriveClient(accessToken);
  const response = await drive.files.list({
    q: "mimeType='application/vnd.google-apps.spreadsheet'",
    fields: "files(id, name, modifiedTime)",
    orderBy: "modifiedTime desc",
  });
  return response.data.files || [];
}

export async function readSheetData(
  accessToken: string,
  spreadsheetId: string,
  range: string
) {
  const sheets = getSheetsClient(accessToken);
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });
  return response.data.values || [];
}

export async function batchUpdateSheet(
  accessToken: string,
  spreadsheetId: string,
  data: { range: string; values: (string | number | null)[][] }[]
) {
  const sheets = getSheetsClient(accessToken);
  const response = await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: "USER_ENTERED",
      data,
    },
  });
  return response.data;
}

export async function appendToSheet(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  values: (string | number | null)[][]
) {
  const sheets = getSheetsClient(accessToken);
  const response = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values },
  });
  return response.data;
}

export async function createSheetTab(
  accessToken: string,
  spreadsheetId: string,
  title: string
): Promise<void> {
  const sheets = getSheetsClient(accessToken);
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [{ addSheet: { properties: { title } } }],
    },
  });
}
