import type {
  ParsedExerciseBlock,
  ParsedTrainingDay,
  ParsedProgram,
} from "@/types";

const DAY_PATTERN = /^DAY\s+(\d+)$/i;

export function cleanMuscleGroup(raw: string): string {
  // Remove trailing dashes, en-dashes, em-dashes and whitespace
  let cleaned = raw.replace(/[\s\u2013\u2014-]+$/, "").trim();
  // Title case: capitalize first letter, lowercase the rest
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  }
  return cleaned;
}

export function parseExerciseCell(
  cellValue: string
): { muscleGroup: string; variants: string[] } | null {
  if (!cellValue.includes("\n")) {
    return null;
  }

  const lines = cellValue
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return null;
  }

  const muscleGroup = cleanMuscleGroup(lines[0]);
  const variants = lines.slice(1).filter((l) => l.length > 0);

  if (variants.length === 0) {
    return null;
  }

  return { muscleGroup, variants };
}

export function countBlockRows(
  rows: string[][],
  startRow: number,
  endRow: number
): number {
  let count = 1; // Header row counts as 1
  for (let i = startRow + 1; i < endRow; i++) {
    const row = rows[i];
    if (!row) break;

    // If column A has content, this is a new block or marker — stop
    const colA = (row[0] ?? "").trim();
    if (colA.length > 0) break;

    // Check if any cell in columns B onward has data
    const hasData = row.slice(1).some((cell) => {
      const val = (cell ?? "").toString().trim();
      return val.length > 0;
    });
    if (!hasData) break;

    count++;
  }
  return count;
}

export function parseSheetData(
  tabName: string,
  rows: string[][]
): ParsedProgram {
  // Step 1: Find DAY markers
  const dayMarkers: { dayNumber: number; rowIndex: number }[] = [];
  for (let i = 0; i < rows.length; i++) {
    const colA = (rows[i]?.[0] ?? "").trim();
    const match = colA.match(DAY_PATTERN);
    if (match) {
      dayMarkers.push({ dayNumber: parseInt(match[1], 10), rowIndex: i });
    }
  }

  // Step 2: Parse each day
  const days: ParsedTrainingDay[] = dayMarkers.map((marker, idx) => {
    const startRow = marker.rowIndex + 1;
    const endRow =
      idx < dayMarkers.length - 1
        ? dayMarkers[idx + 1].rowIndex
        : rows.length;

    // Step 3: Find exercise blocks within this day's range
    const exercises: ParsedExerciseBlock[] = [];
    for (let i = startRow; i < endRow; i++) {
      const colA = (rows[i]?.[0] ?? "").trim();
      if (colA.length === 0) continue;

      // Skip if this is a DAY marker (shouldn't happen but be safe)
      if (DAY_PATTERN.test(colA)) continue;

      const parsed = parseExerciseCell(colA);
      if (!parsed) continue;

      const setCount = countBlockRows(rows, i, endRow);

      exercises.push({
        muscleGroup: parsed.muscleGroup,
        variants: parsed.variants,
        setCount,
        exerciseOrder: exercises.length,
      });
    }

    return {
      dayNumber: marker.dayNumber,
      dayLabel: `DAY ${marker.dayNumber}`,
      exercises,
    };
  });

  return { tabName, days };
}
