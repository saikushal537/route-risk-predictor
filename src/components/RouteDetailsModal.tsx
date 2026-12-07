import React from 'react';
import { RouteCalculationResult } from '../types';
import {
  X,
  ShieldCheck,
  Compass,
  Layers,
  Calculator,
  CheckCircle,
} from 'lucide-react';

interface RouteDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  routeResult: RouteCalculationResult;
}

export const RouteDetailsModal: React.FC<RouteDetailsModalProps> = ({
  isOpen,
  onClose,
  routeResult,
}) => {
  if (!isOpen) return null;

  const { safeRoute, shortestRoute, start, destination, recommendedRouteId } =
    routeResult;

  const primaryRoute =
    recommendedRouteId === 'safe-route' ? safeRoute : shortestRoute;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative flex flex-col gap-5 max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                Route Segment & Risk Breakdown
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              From <span className="font-semibold text-slate-700">{start.name}</span> to{' '}
              <span className="font-semibold text-slate-700">{destination.name}</span> •
              Showing <strong>{primaryRoute.title}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Driver Safety Advisory */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Driving Precautions & Safety Advisory
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-emerald-800">
            {primaryRoute.safetyAdvice.map((advice, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{advice}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Road Segments Breakdown */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Road Segments & P / A / C / W Scores</span>
          </h3>

          <div className="space-y-2.5">
            {primaryRoute.segments.map((seg, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/60 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{seg.name}</span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      seg.riskScore >= 61
                        ? 'bg-rose-100 text-rose-800'
                        : seg.riskScore >= 31
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    Risk: {seg.riskScore}/100 ({seg.riskLevel.toUpperCase()})
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200/50">
                  <div>
                    <span className="text-slate-400 block">Road Class</span>
                    <span className="font-semibold text-slate-700">{seg.roadType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Length</span>
                    <span className="font-semibold text-slate-700">{seg.distanceKm} km</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Est. Time</span>
                    <span className="font-semibold text-slate-700">{seg.durationMins} mins</span>
                  </div>
                </div>

                {/* Per-segment P, A, C, W chips */}
                <div className="grid grid-cols-4 gap-1.5 text-[10px] font-mono">
                  <div className="bg-white px-2 py-1 rounded border border-slate-200/70 text-slate-700">
                    P: <strong>{seg.riskBreakdown.potholeRisk}</strong>
                  </div>
                  <div className="bg-white px-2 py-1 rounded border border-slate-200/70 text-slate-700">
                    A: <strong>{seg.riskBreakdown.accidentRisk}</strong>
                  </div>
                  <div className="bg-white px-2 py-1 rounded border border-slate-200/70 text-slate-700">
                    C: <strong>{seg.riskBreakdown.congestionRisk}</strong>
                  </div>
                  <div className="bg-white px-2 py-1 rounded border border-slate-200/70 text-slate-700">
                    W: <strong>{seg.riskBreakdown.weatherRisk}</strong>
                  </div>
                </div>

                {seg.factors.length > 0 && (
                  <div className="text-[11px] text-slate-500 bg-white p-2 rounded-lg border border-slate-100">
                    <strong className="text-slate-700">Factors:</strong>{' '}
                    {seg.factors.join('; ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Transparent Weighted Risk Model Specification */}
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Risk Scoring Specification
              </h4>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 font-mono">
              {primaryRoute.modelInfo.modelName}
            </span>
          </div>

          <p className="text-xs text-slate-300 font-mono mb-2">
            {primaryRoute.modelInfo.formula}
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Deterministic weighted scoring (not a trained ML classifier). Inputs P, A, C, W are normalized to 0–100 from road geometry and simulated hazard flags; routes are classified as Low (0–30), Medium (31–60), or High (61–100).
          </p>
        </div>

        {/* Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-slate-800 hover:bg-slate-900 transition cursor-pointer"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
