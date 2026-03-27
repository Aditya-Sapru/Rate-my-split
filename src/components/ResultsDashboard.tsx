import React from 'react';
import type { ScoreResult } from '../types';

interface Props {
  result: ScoreResult | null;
}

export const ResultsDashboard: React.FC<Props> = ({ result }) => {
  if (!result) return null;

  const { score, feedback } = result;

  let scoreColor = "text-red-500";
  let ringColor = "ring-red-500/50";
  if (score >= 8) {
    scoreColor = "text-green-500";
    ringColor = "ring-green-500/50";
  } else if (score >= 5) {
    scoreColor = "text-yellow-500";
    ringColor = "ring-yellow-500/50";
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6 text-center">
      <h2 className="text-2xl font-bold text-gray-300 mb-4">Split Score</h2>
      <div className={`inline-flex items-center justify-center w-40 h-40 rounded-full ring-4 ${ringColor} mb-8`}>
        <div className={`text-6xl font-extrabold ${scoreColor}`}>
          {score.toFixed(1)}<span className="text-2xl text-gray-500 block text-center mt-1">/ 10</span>
        </div>
      </div>

      <div className="text-left text-gray-200">
        <h3 className="text-lg font-semibold text-white mb-4 border-b border-gray-800 pb-2">Feedback & Explanations</h3>
        <ul className="space-y-3">
          {feedback.map((item, i) => {
            let icon = "❌";
            let textColor = "text-red-400";
            let bgColor = "bg-red-500/10";
            let borderColor = "border-red-500/20";
            
            if (item.severity === "good") {
              icon = "✅";
              textColor = "text-green-400";
              bgColor = "bg-green-500/10";
              borderColor = "border-green-500/20";
            } else if (item.severity === "warning") {
              icon = "⚠️";
              textColor = "text-yellow-400";
              bgColor = "bg-yellow-500/10";
              borderColor = "border-yellow-500/20";
            }
            
            return (
               <li key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${bgColor} ${borderColor}`}>
                 <span className="text-lg mt-0.5">{icon}</span>
                 <span className={`text-sm font-medium ${textColor}`}>{item.message}</span>
               </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
