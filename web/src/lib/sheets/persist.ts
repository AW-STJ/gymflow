import { db } from "@/lib/db";

export async function persistSheetSelection(
  id: string,
  name: string
): Promise<void> {
  const now = new Date().toISOString();
  await db.userSettings.bulkPut([
    { key: "connectedSheetId", value: id, updatedAt: now },
    { key: "connectedSheetName", value: name, updatedAt: now },
  ]);
}

export async function clearSheetSelection(): Promise<void> {
  await db.userSettings.bulkDelete([
    "connectedSheetId",
    "connectedSheetName",
    "connectedTabName",
  ]);
}

export async function persistTabSelection(tabName: string): Promise<void> {
  const now = new Date().toISOString();
  await db.userSettings.put({
    key: "connectedTabName",
    value: tabName,
    updatedAt: now,
  });
}

export async function loadSheetSelection(): Promise<{
  id: string;
  name: string;
} | null> {
  const idRow = await db.userSettings.get("connectedSheetId");
  const nameRow = await db.userSettings.get("connectedSheetName");
  if (idRow?.value && nameRow?.value) {
    return { id: idRow.value, name: nameRow.value };
  }
  return null;
}
