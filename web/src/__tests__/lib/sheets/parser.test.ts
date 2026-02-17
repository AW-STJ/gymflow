import { describe, it, expect } from "vitest";
import {
  parseSheetData,
  cleanMuscleGroup,
  parseExerciseCell,
  countBlockRows,
} from "@/lib/sheets/parser";

describe("cleanMuscleGroup", () => {
  it("removes trailing en-dash and whitespace", () => {
    expect(cleanMuscleGroup("Biceps \u2013 ")).toBe("Biceps");
  });

  it("removes trailing hyphen-dash", () => {
    expect(cleanMuscleGroup("traps - ")).toBe("Traps");
  });

  it("normalizes to title case", () => {
    expect(cleanMuscleGroup("traps")).toBe("Traps");
  });

  it("handles already-clean names", () => {
    expect(cleanMuscleGroup("Shoulders")).toBe("Shoulders");
  });

  it("handles multiple trailing dashes", () => {
    expect(cleanMuscleGroup("Back \u2013\u2013 ")).toBe("Back");
  });
});

describe("parseExerciseCell", () => {
  it("parses muscle group and variants from newline-separated cell", () => {
    const result = parseExerciseCell(
      "Shoulders\nSeated Dumbbell Press\nCable Machine Shoulder Press"
    );
    expect(result).toEqual({
      muscleGroup: "Shoulders",
      variants: ["Seated Dumbbell Press", "Cable Machine Shoulder Press"],
    });
  });

  it("cleans muscle group name with trailing dash", () => {
    const result = parseExerciseCell(
      "Biceps \u2013 \nBarbell Bicep Curls\nBayesian Cable Curls"
    );
    expect(result).toEqual({
      muscleGroup: "Biceps",
      variants: ["Barbell Bicep Curls", "Bayesian Cable Curls"],
    });
  });

  it("returns null for single-line cells (no newline)", () => {
    expect(parseExerciseCell("Run")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(parseExerciseCell("")).toBeNull();
  });

  it("skips empty lines after splitting", () => {
    const result = parseExerciseCell("Triceps\nDips\n");
    expect(result).toEqual({
      muscleGroup: "Triceps",
      variants: ["Dips"],
    });
  });

  it("returns null when only muscle group and no variants", () => {
    expect(parseExerciseCell("Shoulders\n")).toBeNull();
  });
});

describe("countBlockRows", () => {
  it("counts consecutive rows with data after header", () => {
    const rows: string[][] = [
      ["Shoulders\nPress", "", "50", "12"],
      ["", "", "55", "10"],
      ["", "", "55", "8"],
      [],
    ];
    expect(countBlockRows(rows, 0, rows.length)).toBe(3);
  });

  it("stops at empty row", () => {
    const rows: string[][] = [
      ["Shoulders\nPress", "", "50", "12"],
      ["", "", "55", "10"],
      [],
      ["", "", "60", "8"],
    ];
    expect(countBlockRows(rows, 0, rows.length)).toBe(2);
  });

  it("stops at next block header (non-empty column A)", () => {
    const rows: string[][] = [
      ["Shoulders\nPress", "", "50", "12"],
      ["", "", "55", "10"],
      ["Triceps\nPushdown", "", "30", "15"],
    ];
    expect(countBlockRows(rows, 0, rows.length)).toBe(2);
  });

  it("returns 1 for single-row block", () => {
    const rows: string[][] = [
      ["Shoulders\nPress", "", "50", "12"],
      [],
    ];
    expect(countBlockRows(rows, 0, rows.length)).toBe(1);
  });
});

describe("parseSheetData", () => {
  const FIXTURE: string[][] = [
    [], // row 0
    [], // row 1
    [], // row 2
    ["DAY 1"], // row 3
    [
      "Shoulders\nSeated Dumbbell Press\nCable Press",
      "Cross Lateral Raise",
      "11",
      "21",
    ],
    ["", "", "18", "9"],
    ["", "", "21", "9"],
    [], // separator
    [
      "Triceps\nTriceps Rope Pushdowns\nStanding Rope Extension",
      "Standing Rope Extension",
      "46",
    ],
    ["", "Rope", "41", "15"],
    ["", "", "46", "12"],
    [], // separator
    ["Run"], // non-exercise row
    [], // separator
    ["DAY 2"], // row 13
    [
      "Biceps \u2013 \nBarbell Curls\nCable Curls",
      "",
      "25",
      "12",
    ],
    ["", "", "25", "10"],
    ["", "", "25", "8"],
    [], // separator
    [
      "Quads\nLeg Press Machine\nSquat\nHack Squat",
      "Leg Press",
      "40",
      "30",
    ],
    ["", "", "80", "9"],
    ["", "", "80", "9"],
    ["", "", "80", "9"],
  ];

  it("finds the correct number of days", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days).toHaveLength(2);
  });

  it("sets correct day numbers and labels", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].dayNumber).toBe(1);
    expect(result.days[0].dayLabel).toBe("DAY 1");
    expect(result.days[1].dayNumber).toBe(2);
    expect(result.days[1].dayLabel).toBe("DAY 2");
  });

  it("parses exercises within each day", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].exercises).toHaveLength(2); // Shoulders, Triceps
    expect(result.days[1].exercises).toHaveLength(2); // Biceps, Quads
  });

  it("parses muscle group names correctly", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].exercises[0].muscleGroup).toBe("Shoulders");
    expect(result.days[0].exercises[1].muscleGroup).toBe("Triceps");
    expect(result.days[1].exercises[0].muscleGroup).toBe("Biceps");
    expect(result.days[1].exercises[1].muscleGroup).toBe("Quads");
  });

  it("parses variant names correctly", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].exercises[0].variants).toEqual([
      "Seated Dumbbell Press",
      "Cable Press",
    ]);
    expect(result.days[1].exercises[1].variants).toEqual([
      "Leg Press Machine",
      "Squat",
      "Hack Squat",
    ]);
  });

  it("calculates setCount from data rows", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].exercises[0].setCount).toBe(3); // 3 rows
    expect(result.days[0].exercises[1].setCount).toBe(3);
    expect(result.days[1].exercises[0].setCount).toBe(3);
    expect(result.days[1].exercises[1].setCount).toBe(4); // 4 rows
  });

  it("assigns sequential exerciseOrder within each day", () => {
    const result = parseSheetData("Test", FIXTURE);
    expect(result.days[0].exercises[0].exerciseOrder).toBe(0);
    expect(result.days[0].exercises[1].exerciseOrder).toBe(1);
    expect(result.days[1].exercises[0].exerciseOrder).toBe(0);
    expect(result.days[1].exercises[1].exerciseOrder).toBe(1);
  });

  it("skips non-exercise rows like Run", () => {
    const result = parseSheetData("Test", FIXTURE);
    const muscleGroups = result.days[0].exercises.map((e) => e.muscleGroup);
    expect(muscleGroups).not.toContain("Run");
  });

  it("sets the tabName on the result", () => {
    const result = parseSheetData("2025 2x Daily", FIXTURE);
    expect(result.tabName).toBe("2025 2x Daily");
  });

  it("returns empty days array for sheet with no DAY markers", () => {
    const result = parseSheetData("Empty", [["hello"], ["world"]]);
    expect(result.days).toEqual([]);
  });

  it("handles DAY marker with no exercises", () => {
    const result = parseSheetData("Sparse", [["DAY 1"], [], ["DAY 2"]]);
    expect(result.days).toHaveLength(2);
    expect(result.days[0].exercises).toEqual([]);
    expect(result.days[1].exercises).toEqual([]);
  });
});
