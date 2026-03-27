// src/utils/scoring.ts
import type { Analysis, ScoreResult, FeedbackItem, MuscleGroup, MovementPattern, Split } from "../types";
import { musclePriority } from "../data/exerciseMap";

function getRecoveryRisk(
  prevRole: "primary" | "secondary",
  currRole: "primary" | "secondary",
  prevPattern: MovementPattern,
  currPattern: MovementPattern,
  gap: number
): "high" | "moderate" | "low" | "none" {
  if (gap >= 2) return "none";

  if (prevRole === "primary" && currRole === "primary") {
    if (prevPattern === currPattern) return "high";
    return "moderate";
  }

  return "low";
}

export function scoreSplit(analysis: Analysis, split: Split): ScoreResult {
  let score = 10;
  let minorIssuesCount = 0;
  const feedback: FeedbackItem[] = [];

  const addFeedback = (message: string, severity: "good" | "warning" | "bad") => {
    feedback.push({ message, severity });
  };

  // --- NEW SESSION EVALUATIONS ---
  split.forEach((day, index) => {
    const dayNum = index + 1;
    const dayName = day.name || `Day ${dayNum}`;
    const exercises = day.exercises;
    const count = exercises.length;

    if (count === 0) return;

    // 1. Session Volume Constraints (simplified)
    if (count > 10) {
      score -= 2.0;
      addFeedback(`${dayName}: Session contains excessive exercise volume (${count} exercises). Consider splitting into two sessions.`, "bad");
    } else if (count > 8) {
      score -= 1.0;
      addFeedback(`${dayName}: High session volume (${count} exercises). Recovery may be compromised.`, "warning");
    } else if (count < 3) {
      score -= 1.0;
      addFeedback(`${dayName}: Insufficient session volume (${count} exercises).`, "warning");
    }

    // 2. Session Fatigue Score
    let fatigueScore = 0;
    let isolationCount = 0;
    exercises.forEach(ex => {
      fatigueScore += ex.type === "compound" ? 1.0 : 0.6;
      if (ex.type === "isolation") isolationCount++;
    });

    if (fatigueScore > 8) {
      score -= 2.0;
      addFeedback(`${dayName}: Extreme fatigue load (Score: ${fatigueScore.toFixed(1)}).`, "bad");
    } else if (fatigueScore > 6.5) {
      score -= 1.0;
      addFeedback(`${dayName}: High fatigue load (Score: ${fatigueScore.toFixed(1)}).`, "warning");
    }

    // 3. Movement Pattern Redundancy (isolation pattern excluded — not inherently redundant)
    const patternCounts: Record<string, number> = {};
    exercises.forEach(ex => {
      if (ex.pattern === "isolation") return; // isolation exercises are not redundant by default
      patternCounts[ex.pattern] = (patternCounts[ex.pattern] || 0) + 1;
    });

    for (const [pattern, pCount] of Object.entries(patternCounts)) {
      if (pCount >= 4) {
        score -= 1.2;
        addFeedback(`${dayName}: Multiple exercises target the same movement pattern (≥4 ${pattern.replace(/_/g, ' ')} exercises).`, "bad");
      } else if (pCount === 3) {
        score -= 0.5;
        minorIssuesCount++;
        addFeedback(`${dayName}: Multiple exercises target the same movement pattern (3 ${pattern.replace(/_/g, ' ')} exercises).`, "warning");
      }
    }

    // 4. Optional Isolation Safeguard (only when combined with high total volume)
    if (isolationCount > 5 && count > 7) {
      score -= 0.5;
      minorIssuesCount++;
      addFeedback(`${dayName}: High isolation focus (${isolationCount} isolation exercises in a high-volume session).`, "warning");
    }
  });

  const muscles = Object.keys(analysis.frequency.primary) as MuscleGroup[];

  // 1. Frequency Evaluation (normalised to per-week rate)
  const totalDays = analysis.totalDays;
  const idealFreqPerWeek = totalDays <= 3 ? 1.5 : 2.0;

  muscles.forEach(muscle => {
    const pFreq = analysis.frequency.primary[muscle];
    const sFreq = analysis.frequency.secondary[muscle];
    const effectiveFreqPerCycle = pFreq + Math.min(sFreq * 0.5, 1.5);

    // Normalise to per-week rate so scoring is consistent across any split length
    const freqPerWeek = (effectiveFreqPerCycle / totalDays) * 7;

    const isPrimary = musclePriority[muscle] === "primary";

    if (freqPerWeek < 0.5) {
      if (isPrimary) {
        score -= 2.0;
        addFeedback(`${muscle} is completely neglected (~${freqPerWeek.toFixed(1)}x/week, optimal: ~${idealFreqPerWeek}x/week)`, "bad");
      } else {
        score -= 0.5;
        minorIssuesCount++;
        addFeedback(`Consider adding work for ${muscle} (~${freqPerWeek.toFixed(1)}x/week)`, "warning");
      }
    } else if (freqPerWeek < 1.2) {
      if (isPrimary) {
        score -= 0.5;
        minorIssuesCount++;
        addFeedback(`${muscle} trained ~${freqPerWeek.toFixed(1)}x/week (optimal: ~${idealFreqPerWeek}x/week)`, "warning");
      }
      // Secondary muscles at low frequency are fine
    } else if (freqPerWeek <= idealFreqPerWeek + 1.0) {
      if (isPrimary) {
        addFeedback(`Optimal frequency for ${muscle} (~${freqPerWeek.toFixed(1)}x/week)`, "good");
      }
    } else {
      score -= 0.5;
      minorIssuesCount++;
      addFeedback(`Overtraining risk for ${muscle} (~${freqPerWeek.toFixed(1)}x/week). Potential junk volume.`, "warning");
    }
  });

  // 2. Recovery Logic (Pattern & Role Aware)
  muscles.forEach(muscle => {
    const hits = analysis.hits[muscle];
    
    // Sort hits chronologically to safely check gaps across days
    // Hits on the same day don't count as recovery penalties (they are the same session)
    const uniqueDays = Array.from(new Set(hits.map(h => h.dayIndex))).sort((a,b) => a-b);
    
    if (uniqueDays.length > 1) {
      for (let i = 0; i < uniqueDays.length; i++) {
        const d1 = uniqueDays[i];
        const d2 = uniqueDays[(i + 1) % uniqueDays.length];
        
        // Calculate gap including wrap-around
        let gap = d2 - d1;
        if (gap <= 0) gap += totalDays;
        
        if (gap < 2) {
          // Find the worst role/pattern clash between these two days
          const hitsD1 = hits.filter(h => h.dayIndex === d1);
          const hitsD2 = hits.filter(h => h.dayIndex === d2);
          
          let worstRisk = "low";
          for (const h1 of hitsD1) {
            for (const h2 of hitsD2) {
              const risk = getRecoveryRisk(h1.role, h2.role, h1.pattern, h2.pattern, gap);
              if (risk === "high") worstRisk = "high";
              else if (risk === "moderate" && worstRisk !== "high") worstRisk = "moderate";
            }
          }
          
          if (worstRisk === "high") {
            score -= 1.5;
            addFeedback(`${muscle} trained on consecutive days with the same movement pattern (high fatigue risk 🔴)`, "bad");
          } else if (worstRisk === "moderate") {
            score -= 0.5;
            minorIssuesCount++;
            addFeedback(`${muscle} trained on consecutive days with different movement patterns (moderate risk 🟡)`, "warning");
          } else if (worstRisk === "low") {
            addFeedback(`${muscle} indirectly trained on consecutive days (low risk 🔵)`, "good");
          }
        }
      }
    }
  });

  // 3. Volume Imbalance Detection (penalties kept, messages removed to avoid confusing UX)
  const volumeScores = muscles.map(m => {
    return analysis.volume.primary[m] + (analysis.volume.secondary[m] * 0.3);
  }).filter(v => v > 0);
  
  if (volumeScores.length > 0) {
    const maxVolume = Math.max(...volumeScores);
    const minVolume = Math.min(...volumeScores);
    
    if (maxVolume > 3 * minVolume && minVolume > 0) {
      score -= 0.8;
    } else if (maxVolume > 2 * minVolume && minVolume > 0) {
      score -= 0.5;
      minorIssuesCount++;
    } else if (maxVolume > 1.5 * minVolume && minVolume > 0) {
      score -= 0.3;
      minorIssuesCount++;
    }
  }

  // 4. Compound Lifts
  if (analysis.compoundCount === 0 && analysis.frequency.primary.chest !== undefined) {
    // Only verify compounds if there are actually exercises in the split
    const totalFreq = muscles.reduce((acc, m) => acc + analysis.frequency.primary[m], 0);
    if (totalFreq > 0) {
      score -= 1.0;
      addFeedback("No compound lifts detected (e.g., squat, bench, pull-ups)", "warning");
    }
  }

  // 5. Apply Minor Issues Penalty
  score -= (minorIssuesCount * 0.2);

  // 6. Conditional Score Cap
  const hasWarnings = feedback.some(f => f.severity === "warning" || f.severity === "bad");
  if (hasWarnings) {
    score = Math.min(score, 9.5);
  }

  // Clamp and round
  score = Math.max(1, Math.min(10, score));
  score = Math.round(score * 10) / 10;

  return { score, feedback };
}
