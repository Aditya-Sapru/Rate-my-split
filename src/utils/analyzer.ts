// src/utils/analyzer.ts
import type { Split, Analysis, MuscleGroup, MuscleHit } from "../types";

export function analyzeSplit(split: Split): Analysis {
  const muscles: MuscleGroup[] = [
    "chest", "back", "glutes", "quads", "hamstrings", 
    "shoulders", "biceps", "triceps", "core", "calves"
  ];
  
  const frequency = {
    primary: {} as Record<MuscleGroup, number>,
    secondary: {} as Record<MuscleGroup, number>
  };
  const volume = {
    primary: {} as Record<MuscleGroup, number>,
    secondary: {} as Record<MuscleGroup, number>
  };
  const hits: Record<MuscleGroup, MuscleHit[]> = {} as Record<MuscleGroup, MuscleHit[]>;

  muscles.forEach(m => {
    frequency.primary[m] = 0;
    frequency.secondary[m] = 0;
    volume.primary[m] = 0;
    volume.secondary[m] = 0;
    hits[m] = [];
  });

  let compoundCount = 0;
  const totalDays = split.length;

  split.forEach((day, index) => {

    // Track which muscles were trained as primary or secondary TODAY to calculate frequency
    // (A muscle hit multiple times in a day still only counts as 1 for frequency)
    const dailyRole = new Map<MuscleGroup, "primary" | "secondary">();

    day.exercises.forEach(exercise => {
      if (exercise.type === "compound") compoundCount++;

      // Primary
      exercise.muscles.primary.forEach(muscle => {
        volume.primary[muscle] += 1;
        // Upgrade role to primary if it was secondary before today
        dailyRole.set(muscle, "primary");
        hits[muscle].push({ dayIndex: index, role: "primary", pattern: exercise.pattern });
      });

      // Secondary
      exercise.muscles.secondary.forEach(muscle => {
        volume.secondary[muscle] += 1;
        // Only set to secondary if it hasn't been hit as primary today
        if (!dailyRole.has(muscle)) dailyRole.set(muscle, "secondary");
        hits[muscle].push({ dayIndex: index, role: "secondary", pattern: exercise.pattern });
      });
    });

    dailyRole.forEach((role, muscle) => {
      frequency[role][muscle] += 1;
    });
  });

  return { totalDays, frequency, volume, hits, compoundCount };
}
