// src/utils/search.ts
import type { Exercise } from "../types";

/**
 * Weighted fuzzy scoring:
 *   100 — exact prefix match on name
 *    80 — exact prefix match on an alias
 *    70 — substring match on name
 *    50 — substring match on an alias
 *    30 per word — word-token overlap (name words starting with query words)
 *    20 per word — word-token overlap on aliases
 */
function scoreMatch(query: string, exercise: Exercise): number {
  if (!query) return 0;
  const q = query.toLowerCase().trim();
  const name = exercise.name.toLowerCase();
  const aliases = (exercise.aliases ?? []).map(a => a.toLowerCase());

  // Exact prefix on name
  if (name.startsWith(q)) return 100;

  // Exact prefix on any alias
  if (aliases.some(a => a.startsWith(q))) return 80;

  // Substring in name
  if (name.includes(q)) return 70;

  // Substring in any alias
  if (aliases.some(a => a.includes(q))) return 50;

  // Word-token overlap — name
  const queryWords = q.split(/\s+/);
  const nameWords = name.split(/\s+/);
  const nameOverlap = queryWords.filter(qw =>
    nameWords.some(nw => nw.startsWith(qw))
  ).length;
  if (nameOverlap > 0) return nameOverlap * 30;

  // Word-token overlap — aliases
  let aliasOverlap = 0;
  for (const alias of aliases) {
    const aliasWords = alias.split(/\s+/);
    const overlap = queryWords.filter(qw =>
      aliasWords.some(aw => aw.startsWith(qw))
    ).length;
    if (overlap > aliasOverlap) aliasOverlap = overlap;
  }
  if (aliasOverlap > 0) return aliasOverlap * 20;

  return 0;
}

export interface SearchResult extends Exercise {
  score: number;
}

export function searchExercises(
  query: string,
  list: Exercise[],
  limit = 6
): SearchResult[] {
  const q = query.trim();
  if (!q) return [];

  return list
    .map(ex => ({ ...ex, score: scoreMatch(q, ex) }))
    .filter(ex => ex.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
