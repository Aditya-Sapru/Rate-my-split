// src/types/index.ts

export type MuscleGroup = 
  | "chest" 
  | "back" 
  | "glutes"
  | "quads"
  | "hamstrings"
  | "shoulders" 
  | "biceps" 
  | "triceps" 
  | "core" 
  | "calves";

export type MusclePriority = "primary" | "secondary";
export type ExerciseType = "compound" | "isolation";

export type MovementPattern =
  | "squat"
  | "hinge"
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "isolation";

export interface Exercise {
  id: string;
  name: string;
  muscles: {
    primary: MuscleGroup[];
    secondary: MuscleGroup[];
  };
  pattern: MovementPattern;
  type: ExerciseType;
  aliases?: string[];
}

export interface FeedbackItem {
  message: string;
  severity: "good" | "warning" | "bad";
}

export interface Day {
  id: string;       // e.g., "day-1"
  name?: string;    // Custom name, e.g., "Push". If omitted, defaults to index-based label.
  exercises: Exercise[];
}

export type Split = Day[];

export interface MuscleHit {
  dayIndex: number;
  role: "primary" | "secondary";
  pattern: MovementPattern;
}

export interface Analysis {
  totalDays: number;
  frequency: {
    primary: Record<MuscleGroup, number>;
    secondary: Record<MuscleGroup, number>;
  };
  volume: {
    primary: Record<MuscleGroup, number>;
    secondary: Record<MuscleGroup, number>;
  };
  hits: Record<MuscleGroup, MuscleHit[]>; // Chronological hits per muscle
  compoundCount: number;
}

export interface ScoreResult {
  score: number;
  feedback: FeedbackItem[];
}
