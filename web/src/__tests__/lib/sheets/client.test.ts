import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSetCredentials = vi.fn();
const mockFilesList = vi.fn();
const mockValuesGet = vi.fn();
const mockValuesBatchUpdate = vi.fn();
const mockSpreadsheetsGet = vi.fn();

vi.mock("googleapis", () => ({
  google: {
    auth: {
      OAuth2: vi.fn(() => ({ setCredentials: mockSetCredentials })),
    },
    sheets: vi.fn(() => ({
      spreadsheets: {
        get: mockSpreadsheetsGet,
        values: {
          get: mockValuesGet,
          batchUpdate: mockValuesBatchUpdate,
        },
      },
    })),
    drive: vi.fn(() => ({
      files: { list: mockFilesList },
    })),
  },
}));

import {
  listSpreadsheets,
  listSheetTabs,
  readSheetData,
  batchUpdateSheet,
} from "@/lib/sheets/client";

describe("listSpreadsheets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls drive.files.list with spreadsheet mime type filter", async () => {
    mockFilesList.mockResolvedValue({ data: { files: [] } });

    await listSpreadsheets("test-token");

    expect(mockSetCredentials).toHaveBeenCalledWith({
      access_token: "test-token",
    });
    expect(mockFilesList).toHaveBeenCalledWith(
      expect.objectContaining({
        q: "mimeType='application/vnd.google-apps.spreadsheet'",
      })
    );
  });

  it("returns files array from response", async () => {
    const files = [
      { id: "1", name: "Sheet A", modifiedTime: "2026-01-01" },
      { id: "2", name: "Sheet B", modifiedTime: "2026-01-02" },
    ];
    mockFilesList.mockResolvedValue({ data: { files } });

    const result = await listSpreadsheets("test-token");
    expect(result).toEqual(files);
  });

  it("returns empty array when no files in response", async () => {
    mockFilesList.mockResolvedValue({ data: {} });

    const result = await listSpreadsheets("test-token");
    expect(result).toEqual([]);
  });
});

describe("listSheetTabs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls spreadsheets.get with correct params and returns mapped tabs", async () => {
    mockSpreadsheetsGet.mockResolvedValue({
      data: {
        sheets: [
          {
            properties: {
              title: "2025 2x Daily",
              index: 0,
              gridProperties: { rowCount: 200, columnCount: 26 },
            },
          },
          {
            properties: {
              title: "2024 Nov",
              index: 1,
              gridProperties: { rowCount: 100, columnCount: 10 },
            },
          },
        ],
      },
    });

    const result = await listSheetTabs("token", "sheet-id");

    expect(mockSpreadsheetsGet).toHaveBeenCalledWith({
      spreadsheetId: "sheet-id",
      fields: "sheets.properties",
    });
    expect(result).toEqual([
      { title: "2025 2x Daily", index: 0, rowCount: 200, columnCount: 26 },
      { title: "2024 Nov", index: 1, rowCount: 100, columnCount: 10 },
    ]);
  });

  it("returns empty array when no sheets", async () => {
    mockSpreadsheetsGet.mockResolvedValue({ data: {} });

    const result = await listSheetTabs("token", "sheet-id");
    expect(result).toEqual([]);
  });
});

describe("readSheetData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls spreadsheets.values.get with correct params", async () => {
    mockValuesGet.mockResolvedValue({ data: { values: [["A1"]] } });

    await readSheetData("token", "sheet-id", "Sheet1!A1:B2");

    expect(mockValuesGet).toHaveBeenCalledWith({
      spreadsheetId: "sheet-id",
      range: "Sheet1!A1:B2",
    });
  });

  it("returns values from response", async () => {
    const values = [
      ["A1", "B1"],
      ["A2", "B2"],
    ];
    mockValuesGet.mockResolvedValue({ data: { values } });

    const result = await readSheetData("token", "id", "range");
    expect(result).toEqual(values);
  });

  it("returns empty array when no values", async () => {
    mockValuesGet.mockResolvedValue({ data: {} });

    const result = await readSheetData("token", "id", "range");
    expect(result).toEqual([]);
  });
});

describe("batchUpdateSheet", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls batchUpdate with USER_ENTERED input option", async () => {
    mockValuesBatchUpdate.mockResolvedValue({ data: {} });

    const data = [{ range: "Sheet1!A1", values: [["hello"]] }];
    await batchUpdateSheet("token", "sheet-id", data);

    expect(mockValuesBatchUpdate).toHaveBeenCalledWith({
      spreadsheetId: "sheet-id",
      requestBody: {
        valueInputOption: "USER_ENTERED",
        data,
      },
    });
  });
});
