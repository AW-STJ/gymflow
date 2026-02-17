import { db } from "@/lib/db";
import type { ParsedProgram } from "@/types";

export async function importProgramToDb(
  parsed: ParsedProgram
): Promise<number> {
  return db.transaction(
    "rw",
    [db.programs, db.trainingDays, db.exercises, db.programExercises],
    async (): Promise<number> => {
      const now = new Date().toISOString();

      // Deactivate existing active programs
      const activePrograms = await db.programs.filter((p) => p.isActive).toArray();
      for (const prog of activePrograms) {
        await db.programs.update(prog.id!, {
          isActive: false,
          updatedAt: now,
        });
      }

      // Create program
      const programId = (await db.programs.add({
        name: parsed.tabName,
        isActive: true,
        startDate: now,
        createdAt: now,
        updatedAt: now,
      })) as number;

      for (const day of parsed.days) {
        const trainingDayId = (await db.trainingDays.add({
          programId,
          dayNumber: day.dayNumber,
          dayName: day.dayLabel,
          dayOrder: day.dayNumber,
        })) as number;

        for (const block of day.exercises) {
          // Create exercise entries for each variant (deduplicate by name + muscleGroup)
          for (const variantName of block.variants) {
            const existing = await db.exercises
              .where("name")
              .equals(variantName)
              .and((e) => e.muscleGroup === block.muscleGroup)
              .first();

            if (!existing) {
              await db.exercises.add({
                name: variantName,
                muscleGroup: block.muscleGroup,
                isCustom: false,
                createdAt: now,
              });
            }
          }

          // Link first variant as the primary exercise for this program slot
          const primaryExercise = await db.exercises
            .where("name")
            .equals(block.variants[0])
            .and((e) => e.muscleGroup === block.muscleGroup)
            .first();

          if (primaryExercise?.id) {
            await db.programExercises.add({
              trainingDayId,
              exerciseId: primaryExercise.id,
              targetSets: block.setCount,
              exerciseOrder: block.exerciseOrder,
            });
          }
        }
      }

      return programId;
    }
  );
}
