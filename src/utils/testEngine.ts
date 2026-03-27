// src/utils/testEngine.ts
import { analyzeSplit } from "./analyzer.js";
import { scoreSplit } from "./scoring.js";
import type { Split } from "../types/index.js";
import { exerciseList } from "../data/exerciseMap.js";

function ex(id: string) {
  const found = exerciseList.find(e => e.id === id);
  if (!found) throw new Error(`Exercise not found: ${id}`);
  return found;
}

const overtrainingSplit: Split = [
  { id: "1", name: "Day 1", exercises: [ex("bb_bench_press"), ex("dumbbell_fly")] },
  { id: "2", name: "Day 2", exercises: [ex("push_up"), ex("incline_db_bench")] },
  { id: "3", name: "Day 3", exercises: [ex("pec_deck")] },
  { id: "4", name: "Day 4", exercises: [ex("bb_bench_press")] },
  { id: "5", name: "Day 5", exercises: [ex("dumbbell_fly")] },
  { id: "6", name: "Day 6", exercises: [] },
  { id: "7", name: "Day 7", exercises: [] },
];

const normalSplit: Split = [
  { id: "1", name: "Day 1", exercises: [ex("bb_bench_press"), ex("tricep_pushdown"), ex("overhead_press")] },
  { id: "2", name: "Day 2", exercises: [ex("pull_up"), ex("db_curl"), ex("bb_row")] },
  { id: "3", name: "Day 3", exercises: [] },
  { id: "4", name: "Day 4", exercises: [ex("incline_db_bench"), ex("lateral_raise")] },
  { id: "5", name: "Day 5", exercises: [ex("bb_squat"), ex("leg_press"), ex("leg_extension")] },
  { id: "6", name: "Day 6", exercises: [] },
  { id: "7", name: "Day 7", exercises: [] },
];

console.log("--- OVERTRAINING CASE ---");
const overAnalysis = analyzeSplit(overtrainingSplit);
console.log("Chest Frequency:", overAnalysis.frequency.primary.chest);
console.log("Result:", JSON.stringify(scoreSplit(overAnalysis, overtrainingSplit), null, 2));

console.log("\n--- NORMAL CASE ---");
const normalAnalysis = analyzeSplit(normalSplit);
console.log("Chest Frequency:", normalAnalysis.frequency.primary.chest);
console.log("Quads Frequency:", normalAnalysis.frequency.primary.quads);
console.log("Result:", JSON.stringify(scoreSplit(normalAnalysis, normalSplit), null, 2));
