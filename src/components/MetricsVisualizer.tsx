// src/components/MetricsVisualizer.tsx
import React from 'react';
import type { Analysis, MuscleGroup } from '../types';
import { musclePriority } from '../data/exerciseMap';

interface Props {
  analysis: Analysis;
  totalDays: number;
}

const MUSCLES: MuscleGroup[] = [
  "chest", "back", "quads", "hamstrings", "glutes",
  "shoulders", "biceps", "triceps", "core", "calves"
];

type Status = "optimal" | "suboptimal" | "too-high" | "neglected";

interface StatusConfig {
  label: string;
  icon: string;
  badge: string;
  bar: string;
  tooltip: string;
}

const STATUS_CONFIG: Record<Status, StatusConfig> = {
  optimal: {
    label: "Optimal",
    icon: "✅",
    badge: "bg-green-500/20 text-green-400 ring-1 ring-green-500/30",
    bar: "bg-green-500",
    tooltip: "Training frequency is in the optimal recovery range (~2x/week)",
  },
  suboptimal: {
    label: "Low",
    icon: "⚠️",
    badge: "bg-yellow-500/20 text-yellow-400 ring-1 ring-yellow-500/30",
    bar: "bg-yellow-500",
    tooltip: "Frequency is below optimal — consider adding another session",
  },
  "too-high": {
    label: "Too High",
    icon: "🔥",
    badge: "bg-orange-500/20 text-orange-400 ring-1 ring-orange-500/30",
    bar: "bg-orange-500",
    tooltip: "Training frequency exceeds optimal recovery range",
  },
  neglected: {
    label: "Neglected",
    icon: "❌",
    badge: "bg-red-500/20 text-red-400 ring-1 ring-red-500/30",
    bar: "bg-red-500",
    tooltip: "This muscle group is not being trained in your split",
  },
};

function getStatus(freqPerWeek: number, isPrimary: boolean): Status {
  if (freqPerWeek === 0) return "neglected";
  if (freqPerWeek >= 1.7 && freqPerWeek <= 2.5) return "optimal";
  if (freqPerWeek > 2.5) return "too-high";
  // 0 < x < 1.7
  return isPrimary ? "suboptimal" : "optimal"; // secondary muscles are fine at lower freq
}

const LEGEND: { status: Status; label: string }[] = [
  { status: "optimal", label: "Optimal (1.7–2.5x/week)" },
  { status: "suboptimal", label: "Low frequency" },
  { status: "too-high", label: "Too High (>2.5x/week)" },
  { status: "neglected", label: "Neglected" },
];

export const MetricsVisualizer: React.FC<Props> = ({ analysis, totalDays }) => {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
      {/* Header */}
      <div className="mb-5 pb-4 border-b border-gray-800">
        <h3 className="text-xl font-bold text-white tracking-tight">
          Muscle Coverage &amp; Frequency
        </h3>
        <p className="text-sm text-gray-500 mt-1">Weekly normalized training frequency per muscle group</p>
      </div>

      {/* Muscle rows */}
      <div className="space-y-2">
        {MUSCLES.map((muscle) => {
          const pFreq = analysis.frequency.primary[muscle] || 0;
          const sFreq = analysis.frequency.secondary[muscle] || 0;
          const effectivePerCycle = pFreq + Math.min(sFreq * 0.5, 1.5);
          const freqPerWeek = totalDays > 0 ? (effectivePerCycle / totalDays) * 7 : 0;
          const isPrimary = musclePriority[muscle] === "primary";

          const status = getStatus(freqPerWeek, isPrimary);
          const cfg = STATUS_CONFIG[status];

          // 5 blocks, scaled so 2x/week = 4 blocks (cap 5)
          const filledBlocks = Math.min(5, Math.round(freqPerWeek * 2));

          return (
            <div
              key={muscle}
              className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-800/40 transition-colors group"
            >
              {/* Muscle name */}
              <div className="flex items-center gap-1.5 w-28 flex-shrink-0">
                <span className="text-gray-300 capitalize text-sm font-semibold">{muscle}</span>
                {isPrimary && (
                  <span className="text-indigo-400 text-xs font-bold" title="Primary muscle group">*</span>
                )}
              </div>

              {/* Progress blocks */}
              <div className="flex items-center gap-1 flex-shrink-0">
                {Array.from({ length: 5 }, (_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3.5 rounded-sm transition-colors ${
                      i < filledBlocks ? cfg.bar : "bg-gray-700/60"
                    }`}
                  />
                ))}
              </div>

              {/* Frequency text */}
              <span className="text-xs text-gray-400 font-mono tabular-nums flex-shrink-0">
                {freqPerWeek.toFixed(1)}x/wk
              </span>

              {/* Status badge (pushed to right) */}
              <div className="ml-auto">
                <span
                  title={cfg.tooltip}
                  className={`
                    inline-flex items-center gap-1 text-xs font-semibold
                    px-2.5 py-0.5 rounded-full cursor-default
                    ${cfg.badge}
                  `}
                >
                  <span>{cfg.icon}</span>
                  <span>{cfg.label}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 pt-4 border-t border-gray-800 flex flex-wrap gap-x-5 gap-y-2">
        {LEGEND.map(({ status, label }) => {
          const cfg = STATUS_CONFIG[status];
          return (
            <div key={status} className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.badge}`}>
                {cfg.icon} {cfg.label}
              </span>
              <span className="text-xs text-gray-600">{label}</span>
            </div>
          );
        })}
        <span className="ml-auto text-xs text-gray-600">* Primary muscle group</span>
      </div>
    </div>
  );
};
