// src/components/WelcomeState.tsx
import React from 'react';
import { Activity, Dumbbell, Target, Sparkles } from 'lucide-react';

export const WelcomeState: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 md:p-12 h-full bg-gray-800/10 border border-gray-800 rounded-2xl relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[100px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-green-500/10 blur-[100px] rounded-full"></div>
      </div>

      <div className="relative z-10 space-y-8 max-w-lg">
        <div className="flex justify-center">
          <div className="p-4 bg-gray-800 rounded-2xl ring-1 ring-gray-700 shadow-xl shadow-black/50">
            <Activity size={48} className="text-indigo-400" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-white">Ready to Rate Your Split?</h3>
          <p className="text-gray-400">
            Build your training week in the schedule on the left. Once you've added your exercises, we'll analyze your routine for volume, recovery, and frequency balance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-left mt-6">
          <div className="flex items-start gap-3 p-4 bg-gray-900/50 rounded-xl ring-1 ring-gray-800">
            <Dumbbell size={18} className="text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-gray-300">Over 85+ exercises with strict biomechanical tagging</p>
          </div>
          <div className="flex items-start gap-3 p-4 bg-gray-900/50 rounded-xl ring-1 ring-gray-800">
            <Activity size={18} className="text-green-400 shrink-0 mt-0.5" />
            <p className="text-gray-300">Advanced fatigue & recovery monitoring</p>
          </div>
          <div className="flex items-start gap-3 p-4 bg-gray-900/50 rounded-xl ring-1 ring-gray-800">
            <Target size={18} className="text-orange-400 shrink-0 mt-0.5" />
            <p className="text-gray-300">Optimal frequency & volume mapping</p>
          </div>
          <div className="flex items-start gap-3 p-4 bg-gray-900/50 rounded-xl ring-1 ring-gray-800">
            <Sparkles size={18} className="text-purple-400 shrink-0 mt-0.5" />
            <p className="text-gray-300">Actionable insights to optimize your gains</p>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-800 text-gray-500 text-sm">
          Add your exercises and click <span className="text-indigo-400 font-semibold inline-flex items-center gap-1">Rate My Split</span> to begin
        </div>
      </div>
    </div>
  );
};
