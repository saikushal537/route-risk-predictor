import React from 'react';
import { RiskLevel, RouteCalculationResult } from '../types';
import {
  ShieldCheck,
  Clock,
  Milestone,
  AlertTriangle,
  Info,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  Sparkles,
  Calculator,
} from 'lucide-react';

interface ResultsPanelProps {
  routeResult: RouteCalculationResult;
  activeRouteId: 'safe' | 'shortest' | 'both';
  onSetActiveRouteId: (id: 'safe' | 'shortest' | 'both') => void;
  onOpenDetails: () => void;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  routeResult,
  activeRouteId,
  onSetActiveRouteId,
  onOpenDetails,
}) => {
  const {
    safeRoute,
    shortestRoute,
    comparisonSummary,
    recommendedRouteId,
    hasMeaningfulAlternative,
  } = routeResult;

  const riskReduction = shortestRoute.riskScore - safeRoute.riskScore;

  // Primary active route to display on the top 3 KPI cards & formula breakdown
  const displayRoute =
    activeRouteId === 'shortest'
      ? shortestRoute
      : activeRouteId === 'safe'
      ? safeRoute
      : recommendedRouteId === 'safe-route'
      ? safeRoute
      : shortestRoute;

  // Strict 0-30 Low, 31-60 Medium, 61-100 High badge
  const getRiskBadge = (score: number, level: RiskLevel) => {
    if (level === 'high' || score >= 61) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-3 h-3 text-rose-600" />
          High Risk ({score}/100)
        </span>
      );
    }
    if (level === 'medium' || score >= 31) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Medium Risk ({score}/100)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        Low Risk ({score}/100)
      </span>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 61) return 'text-rose-600';
    if (score >= 31) return 'text-amber-600';
    return 'text-emerald-600';
  };

  const { riskBreakdown } = displayRoute;

  return (
    <div className="flex flex-col gap-5 mt-6">
      {/* 3 Main Result Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Card 1: Distance */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Milestone className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Distance
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {displayRoute.distanceKm}
              </span>
              <span className="text-xs font-medium text-slate-500">km</span>
            </div>
            <span className="text-[11px] text-slate-400">
              {displayRoute.title}
            </span>
          </div>
        </div>

        {/* Card 2: Estimated Travel Time */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Estimated Time
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {displayRoute.durationMins}
              </span>
              <span className="text-xs font-medium text-slate-500">mins</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Adjusted for speed & congestion
            </span>
          </div>
        </div>

        {/* Card 3: Estimated Risk Score */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              displayRoute.riskScore >= 61
                ? 'bg-rose-50 text-rose-600'
                : displayRoute.riskScore >= 31
                ? 'bg-amber-50 text-amber-600'
                : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Predicted Risk Score
            </span>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {displayRoute.riskScore}
                <span className="text-sm font-normal text-slate-400">/100</span>
              </span>
              {getRiskBadge(displayRoute.riskScore, displayRoute.riskLevel)}
            </div>
            <span className="text-[11px] text-slate-400">
              0–30 Low • 31–60 Medium • 61–100 High
            </span>
          </div>
        </div>
      </div>

      {/* Weighted Risk Formula Breakdown Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Weighted Risk Breakdown ({displayRoute.title})
            </h3>
          </div>
          <code className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/70">
            R = 0.30({riskBreakdown.potholeRisk}) + 0.30({riskBreakdown.accidentRisk}) + 0.20({riskBreakdown.congestionRisk}) + 0.20({riskBreakdown.weatherRisk}) ={' '}
            <strong>{riskBreakdown.totalScore}</strong>
          </code>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
          {[
            {
              label: 'Pothole Risk (P)',
              weight: '30%',
              raw: riskBreakdown.potholeRisk,
              weighted: riskBreakdown.weightedPothole,
              barColor: 'bg-orange-500',
            },
            {
              label: 'Accident Risk (A)',
              weight: '30%',
              raw: riskBreakdown.accidentRisk,
              weighted: riskBreakdown.weightedAccident,
              barColor: 'bg-rose-500',
            },
            {
              label: 'Congestion Risk (C)',
              weight: '20%',
              raw: riskBreakdown.congestionRisk,
              weighted: riskBreakdown.weightedCongestion,
              barColor: 'bg-indigo-500',
            },
            {
              label: 'Weather Risk (W)',
              weight: '20%',
              raw: riskBreakdown.weatherRisk,
              weighted: riskBreakdown.weightedWeather,
              barColor: 'bg-blue-500',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.label}</span>
                <span className="text-[10px] font-mono text-slate-500">w={item.weight}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-extrabold text-slate-900">
                  {item.raw}
                  <span className="text-xs font-normal text-slate-400">/100</span>
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-600">
                  +{item.weighted} pts
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                  style={{ width: `${item.raw}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Route Comparison Section */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Route Comparison & Recommendation</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{comparisonSummary}</p>
          </div>

          {/* Map view polyline filter toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto border border-slate-200/60">
            <button
              onClick={() => onSetActiveRouteId('safe')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                activeRouteId === 'safe'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Safe Alternative
            </button>
            <button
              onClick={() => onSetActiveRouteId('shortest')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                activeRouteId === 'shortest'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shortest Only
            </button>
            <button
              onClick={() => onSetActiveRouteId('both')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                activeRouteId === 'both'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Compare Both
            </button>
          </div>
        </div>

        {/* Side-by-Side Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Card A: Shortest Route */}
          <div
            onClick={() => onSetActiveRouteId('shortest')}
            className={`rounded-xl p-4 border transition cursor-pointer ${
              activeRouteId === 'shortest' ||
              (activeRouteId === 'both' && recommendedRouteId === 'shortest-route')
                ? 'border-blue-500 bg-blue-50/40 shadow-sm ring-1 ring-blue-400'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                <h4 className="text-sm font-bold text-slate-900">
                  {shortestRoute.title}
                </h4>
                {recommendedRouteId === 'shortest-route' && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase rounded-full">
                    Recommended
                  </span>
                )}
              </div>
              <span className="text-xs font-medium text-slate-500">Direct Path</span>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Distance
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {shortestRoute.distanceKm} km
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Est. Time
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {shortestRoute.durationMins} mins
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Risk Score
                </span>
                <span className={`text-sm font-bold ${getScoreColor(shortestRoute.riskScore)}`}>
                  {shortestRoute.riskScore}/100 ({shortestRoute.riskLevel.toUpperCase()})
                </span>
              </div>
            </div>

            {shortestRoute.roadClosureEncountered && (
              <div className="mt-2.5 p-2 bg-rose-100/80 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                <span>Blocked: Simulated road closure encountered along this path.</span>
              </div>
            )}

            {shortestRoute.whyRecommended && (
              <div className="mt-2.5 p-2.5 bg-white rounded-lg border border-blue-200/80 text-xs text-slate-700 leading-relaxed">
                <strong className="text-blue-800 block mb-0.5">Assessment:</strong>
                {shortestRoute.whyRecommended}
              </div>
            )}
          </div>

          {/* Card B: Safer Alternative Route */}
          <div
            onClick={() => onSetActiveRouteId('safe')}
            className={`rounded-xl p-4 border transition cursor-pointer relative ${
              activeRouteId === 'safe' ||
              (activeRouteId === 'both' && recommendedRouteId === 'safe-route')
                ? 'border-emerald-500 bg-emerald-50/40 shadow-sm ring-1 ring-emerald-400'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                <h4 className="text-sm font-bold text-slate-900">
                  {safeRoute.title}
                </h4>
                {recommendedRouteId === 'safe-route' && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase rounded-full">
                    Recommended
                  </span>
                )}
              </div>
              {riskReduction > 0 && (
                <span className="inline-flex items-center text-xs font-semibold text-emerald-700">
                  <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                  -{riskReduction} pts risk
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Distance
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {safeRoute.distanceKm} km
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Est. Time
                </span>
                <span className="text-sm font-bold text-slate-800">
                  {safeRoute.durationMins} mins
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                <span className="text-[10px] uppercase text-slate-400 font-semibold block">
                  Risk Score
                </span>
                <span className={`text-sm font-bold ${getScoreColor(safeRoute.riskScore)}`}>
                  {safeRoute.riskScore}/100 ({safeRoute.riskLevel.toUpperCase()})
                </span>
              </div>
            </div>

            <div className="mt-2.5 p-2.5 bg-white rounded-lg border border-emerald-200/80 text-xs text-slate-700 leading-relaxed">
              <strong className="text-emerald-800 block mb-0.5">
                {recommendedRouteId === 'safe-route'
                  ? 'Why recommended:'
                  : 'Alternative corridor status:'}
              </strong>
              {safeRoute.whyRecommended ||
                (hasMeaningfulAlternative
                  ? 'Uses wider corridor geometry with lower risk.'
                  : 'Matches the shortest route corridor under current conditions.')}
            </div>
          </div>
        </div>

        {/* View Route Details Button */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Road geometry: <strong>{routeResult.dataSource}</strong> • Risk inputs:{' '}
              <strong>Simulated</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDetails}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 transition cursor-pointer border border-blue-200/80 active:scale-95"
          >
            <span>View Route Details & Segment Breakdown</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
