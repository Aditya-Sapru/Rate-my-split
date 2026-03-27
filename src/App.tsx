// src/App.tsx
import { useState, useEffect, useMemo } from 'react';
import { SplitBuilder } from './components/SplitBuilder';
import { ResultsDashboard } from './components/ResultsDashboard';
import { MetricsVisualizer } from './components/MetricsVisualizer';
import { analyzeSplit } from './utils/analyzer';
import { scoreSplit } from './utils/scoring';
import type { Split, ScoreResult } from './types';
import { WelcomeState } from './components/WelcomeState';
import { Footer } from './components/Footer';
import { Activity } from 'lucide-react';
import { exerciseList } from './data/exerciseMap';

// Helper to look up a structured Exercise by ID for the default split
function ex(id: string) {
  const found = exerciseList.find(e => e.id === id);
  if (!found) throw new Error(`Exercise ID not found: ${id}`);
  return found;
}

const defaultSplit: Split = [
  {
    id: "1", name: "Push",
    exercises: [ex("bb_bench_press"), ex("incline_db_bench"), ex("overhead_press"), ex("lateral_raise"), ex("tricep_pushdown")],
  },
  {
    id: "2", name: "Pull",
    exercises: [ex("pull_up"), ex("bb_row"), ex("lat_pulldown"), ex("db_curl"), ex("face_pull")],
  },
  {
    id: "3", name: "Legs",
    exercises: [ex("bb_squat"), ex("romanian_deadlift"), ex("leg_press"), ex("leg_curl"), ex("calf_raise")],
  },
  {
    id: "4", name: "Rest", exercises: [],
  },
  {
    id: "5", name: "Push",
    exercises: [ex("incline_bb_bench"), ex("cable_fly"), ex("seated_db_press"), ex("overhead_tricep_ext")],
  },
  {
    id: "6", name: "Pull",
    exercises: [ex("chin_up"), ex("seated_cable_row"), ex("rear_delt_fly"), ex("hammer_curl")],
  },
  {
    id: "7", name: "Legs",
    exercises: [ex("hack_squat"), ex("bulgarian_split_squat"), ex("leg_extension"), ex("seated_calf_raise")],
  },
];

function App() {
  const [split, setSplit] = useState<Split>(() => {
    const saved = localStorage.getItem('rateMySplitData');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration check: if data uses old string format for exercises, or old array format for muscles, reset to default
        if (Array.isArray(parsed) && parsed.length > 0) {
          const dayWithExercises = parsed.find((d: any) => d.exercises && d.exercises.length > 0);
          if (dayWithExercises) {
            const firstEx = dayWithExercises.exercises[0];
            if (typeof firstEx === 'string' || Array.isArray(firstEx.muscles)) {
              console.log("Migration: Invalidating old split data.");
              return defaultSplit;
            }
          }
        }
        return parsed;
      } catch {
        return defaultSplit;
      }
    }
    return defaultSplit;
  });

  useEffect(() => {
    localStorage.setItem('rateMySplitData', JSON.stringify(split));
  }, [split]);

  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);

  const analysis = useMemo(() => analyzeSplit(split), [split]);
  const isSplitEmpty = split.every(day => day.exercises.length === 0);

  const handleEvaluate = () => {
    setResult(scoreSplit(analysis, split));
    setHasEvaluated(true);
  };

  useEffect(() => {
    if (hasEvaluated) {
      setResult(scoreSplit(analysis, split));
    }
  }, [analysis, split, hasEvaluated]);

  return (
    <div className="min-h-screen bg-black text-gray-100 selection:bg-green-500/30 pb-20">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between border-b border-gray-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl ring-1 ring-indigo-500/20">
              <Activity size={32} />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Rate My Split</h1>
              <p className="text-gray-400 mt-1 text-sm">Design, evaluate, and optimize your training blocks</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Your Schedule</h2>
              <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full">
                {split.length} Days
              </span>
            </div>
            <SplitBuilder split={split} setSplit={setSplit} />
            <button 
              onClick={handleEvaluate}
              disabled={isSplitEmpty}
              className="mt-6 w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-500/20 disabled:shadow-none"
            >
              Rate My Split
            </button>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="lg:sticky lg:top-8 h-full">
              {!hasEvaluated ? (
                <WelcomeState />
              ) : (
                <>
                  {result && <ResultsDashboard result={result} />}
                  <MetricsVisualizer analysis={analysis} totalDays={split.length} />
                </>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}

export default App;
