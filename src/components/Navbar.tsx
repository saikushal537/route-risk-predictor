import React from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  BookOpen,
  Radio,
  Calculator,
} from 'lucide-react';
import { HazardScenario } from '../types';

interface NavbarProps {
  isLiveRouting: boolean;
  activeHazards: HazardScenario;
  onOpenHazardModal: () => void;
  onOpenAboutModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isLiveRouting,
  activeHazards,
  onOpenHazardModal,
  onOpenAboutModal,
}) => {
  const activeHazardCount = Object.values(activeHazards).filter(
    (v) => v === true
  ).length;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-none">
                AI Route Risk Predictor{' '}
                <span className="text-blue-600 font-semibold text-xs sm:text-sm">
                  — Chikkaballapur
                </span>
              </h1>
              {/* Live or Local Graph Mode Indicator */}
              <div
                className={`hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isLiveRouting
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
                title={
                  isLiveRouting
                    ? 'Road geometry from Project-OSRM + simulated hazard inputs'
                    : 'Using local Chikkaballapur road graph + simulated hazard inputs'
                }
              >
                <Radio
                  className={`w-3 h-3 ${
                    isLiveRouting ? 'text-emerald-500 animate-pulse' : 'text-amber-500'
                  }`}
                />
                <span>
                  {isLiveRouting
                    ? 'Live OSRM Roads • Sim Hazards'
                    : 'Local Graph • Sim Hazards'}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              For Autonomous Vehicles • SafeRoute AI Chikkaballapur, Karnataka
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Honest Weighted Formula Indicator */}
          <div
            title="Deterministic Weighted Risk Scoring Formula (Rule-Based)"
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80"
          >
            <Calculator className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-mono">R = 0.30P + 0.30A + 0.20C + 0.20W</span>
          </div>

          {/* Try a Hazard Scenario Button */}
          <button
            type="button"
            onClick={onOpenHazardModal}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95 ${
              activeHazardCount > 0
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                : 'bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-200/80'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Try a Hazard Scenario</span>
            {activeHazardCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-amber-700 text-[10px] font-black flex items-center justify-center ml-0.5">
                {activeHazardCount}
              </span>
            )}
          </button>

          {/* About Project Button */}
          <button
            type="button"
            onClick={onOpenAboutModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer border border-slate-200/80 active:scale-95"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">About Project</span>
          </button>
        </div>
      </div>
    </header>
  );
};
