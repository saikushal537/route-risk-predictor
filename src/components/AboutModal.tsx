import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Layers,
  Cpu,
  Database,
  Lightbulb,
  Award,
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<
    'abstract' | 'architecture' | 'algorithms' | 'data' | 'future'
  >('abstract');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 relative flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Review-2 Project Documentation
                </h2>
                <p className="text-xs text-slate-500">
                  AI Route Risk Predictor for Autonomous Vehicles — Chikkaballapur, Karnataka
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('abstract')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'abstract'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Abstract & Problem
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'architecture'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            System Architecture
          </button>
          <button
            onClick={() => setActiveTab('algorithms')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'algorithms'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Dijkstra & Risk Formula
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'data'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Real vs. Simulated Data
          </button>
          <button
            onClick={() => setActiveTab('future')}
            className={`px-3 py-2 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeTab === 'future'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Limitations & Future Scope
          </button>
        </div>

        {/* Tab Content */}
        <div className="text-xs text-slate-700 leading-relaxed space-y-4">
          {activeTab === 'abstract' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-600" />
                  <span>Project Abstract</span>
                </h3>
                <p className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-slate-700 leading-relaxed">
                  Conventional route planners optimize solely for shortest distance or travel time, often directing vehicles through pothole-damaged rural links, accident-prone intersections, or fog-covered ghat sections. <strong>AI Route Risk Predictor for Autonomous Vehicles (Chikkaballapur)</strong> introduces a transparent, multi-factor route risk evaluation prototype tailored to Chikkaballapur district, Karnataka. Using Dijkstra graph search, OpenStreetMap/OSRM road geometry, and the weighted risk index <code>R = 0.30P + 0.30A + 0.20C + 0.20W</code>, it compares shortest and safer route alternatives.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">Problem Statement</h3>
                <p>
                  Chikkaballapur district combines high-speed 4-lane highway stretches (NH-44), urban town bottlenecks, state highways toward Sidlaghatta and Chintamani, and steep hairpin bends ascending Nandi Hills (1,478 m). Under heavy rain, fog, potholes, congestion, or road closures, shortest-distance routing may expose drivers and autonomous navigation stacks to elevated risk.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">Objectives</h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>Visualize Chikkaballapur landmarks and road networks on an interactive Leaflet + OpenStreetMap interface.</li>
                  <li>Compute shortest, fastest, and risk-aware routes using Dijkstra&apos;s algorithm over a district road graph coupled with OSRM driving geometry.</li>
                  <li>Quantify segment and route risk using <code>R = 0.30P + 0.30A + 0.20C + 0.20W</code> with Low (0–30), Medium (31–60), and High (61–100) bands.</li>
                  <li>Provide a clear simulated hazard panel and results dashboard comparing distance, time, and risk.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>System Architecture (Client-Side Prototype)</span>
              </h3>

              <div className="bg-slate-900 text-slate-200 p-4 rounded-2xl font-mono text-[11px] leading-normal space-y-2">
                <div className="text-emerald-400 font-bold">[Presentation Tier — React + TypeScript + Tailwind]</div>
                <div>│  ├── RouteSearchCard (Location Filter, Start/Dest, GPS, Mode Selector)</div>
                <div>│  ├── MapView (Leaflet + OpenStreetMap Tiles, Route Polylines, Hazard Pins)</div>
                <div>│  ├── HazardModal (Simulated P, A, C, W & Closure Scenario Controls)</div>
                <div>│  └── ResultsPanel & RouteDetailsModal (KPIs, P/A/C/W Breakdown, Comparison)</div>
                <div>│</div>
                <div className="text-blue-400 font-bold">[Routing Tier — src/services/router.ts]</div>
                <div>│  ├── Chikkaballapur District Graph (26 Bidirectional Road Edges)</div>
                <div>│  ├── Dijkstra Pathfinding (Shortest, Fastest, & Risk-Aware Modes)</div>
                <div>│  └── Project-OSRM API Client (Real Driving Geometry & Offline Fallback)</div>
                <div>│</div>
                <div className="text-amber-400 font-bold">[Risk Scoring Tier — src/services/riskEngine.ts]</div>
                <div>│  ├── Rule-Based Weighted Formula: R = 0.30P + 0.30A + 0.20C + 0.20W</div>
                <div>│  └── Classification: 0–30 Low | 31–60 Medium | 61–100 High</div>
              </div>
            </div>
          )}

          {activeTab === 'algorithms' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>Algorithms & Weighted Risk Formula</span>
              </h3>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">1. Dijkstra&apos;s Algorithm (Shortest, Fastest & Risk-Aware)</h4>
                  <p className="mt-1 text-slate-600">
                    The Chikkaballapur district road network is modeled as a weighted undirected graph. Dijkstra&apos;s algorithm computes the shortest path by edge distance and an alternative safer path using a risk-penalized edge cost:
                  </p>
                  <code className="block bg-white p-2 rounded-lg border border-slate-200 text-blue-700 font-mono mt-1 text-[11px]">
                    Cost_shortest(e) = Distance(e)
                    <br />
                    Cost_safer(e) = 0.65·Distance(e) + 0.35·Time(e) + 3.2·(R(e)/100)·Distance(e) + ClosurePenalty
                  </code>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-xs">2. Deterministic Weighted Risk Formula (Rule-Based)</h4>
                  <p className="mt-1 text-slate-600">
                    Each segment&apos;s risk score is calculated from normalized 0–100 component scores (no trained ML model is used in this stage):
                  </p>
                  <code className="block bg-white p-2 rounded-lg border border-slate-200 text-emerald-700 font-mono mt-1 text-[11px]">
                    Risk Score (R) = (0.30 × P) + (0.30 × A) + (0.20 × C) + (0.20 × W)
                  </code>
                  <ul className="list-disc pl-5 mt-2 space-y-0.5 text-slate-600 text-[11px]">
                    <li><strong>P (Pothole Risk, 30%):</strong> Road surface class + simulated potholes/wet grip loss.</li>
                    <li><strong>A (Accident Risk, 30%):</strong> Road geometry exposure + simulated accident hotspots/obstacles.</li>
                    <li><strong>C (Congestion Risk, 20%):</strong> Urban/highway traffic baseline + simulated bottlenecks.</li>
                    <li><strong>W (Weather Risk, 20%):</strong> Clear baseline vs. simulated heavy rain and dense fog.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-xs">3. Risk Classification Bands</h4>
                  <div className="grid grid-cols-3 gap-2 mt-1.5 text-center font-semibold text-[11px]">
                    <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                      0 – 30: Low Risk
                    </div>
                    <div className="p-2 rounded-lg bg-amber-100 text-amber-800 border border-amber-200">
                      31 – 60: Medium Risk
                    </div>
                    <div className="p-2 rounded-lg bg-rose-100 text-rose-800 border border-rose-200">
                      61 – 100: High Risk
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Real-World vs. Simulated Data Transparency</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                  <span className="font-bold text-emerald-900 block mb-1">
                    Real Geographic & Map Data:
                  </span>
                  <ul className="list-disc pl-4 text-[11px] text-emerald-800 space-y-1">
                    <li>OpenStreetMap map tiles & attribution.</li>
                    <li>Project-OSRM driving route geometries when online.</li>
                    <li>Browser GPS geolocation (when user grants permission).</li>
                    <li>Verified Chikkaballapur district landmark coordinates.</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl">
                  <span className="font-bold text-amber-900 block mb-1">
                    Simulated / Rule-Based Data:
                  </span>
                  <ul className="list-disc pl-4 text-[11px] text-amber-800 space-y-1">
                    <li>Potholes, accident hotspots, congestion, rain, fog, and road closures.</li>
                    <li>Baseline P, A, C, W scores per road class.</li>
                    <li>Rule-based weighted formula (not a trained ML model).</li>
                    <li>Local district road graph fallback when OSRM is unreachable.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'future' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <span>Limitations & Future Improvements (Next Review)</span>
              </h3>

              <div className="space-y-2">
                <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl">
                  <span className="font-bold text-amber-900 block mb-1">Current Limitations:</span>
                  <ul className="list-disc pl-5 text-[11px] text-amber-800 space-y-1">
                    <li>Hazard conditions are manually simulated rather than ingested from live weather/traffic APIs or vehicle sensors.</li>
                    <li>Risk scoring currently uses a deterministic rule-based formula rather than a trained ML classifier.</li>
                    <li>Routing runs entirely client-side without a persistent backend database of historical accidents.</li>
                  </ul>
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl">
                  <span className="font-bold text-emerald-900 block mb-1">Planned Future Work:</span>
                  <ul className="list-disc pl-5 text-[11px] text-emerald-800 space-y-1">
                    <li>Train a scikit-learn / FastAPI Random Forest model on labeled Karnataka road accident & weather datasets.</li>
                    <li>Connect live weather APIs (precipitation & visibility) and real-time traffic feeds.</li>
                    <li>Add dashcam computer-vision pothole detection feeding live coordinates into the risk graph.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-400">
            Review-2 Presentation • AI Route Risk Predictor for Autonomous Vehicles
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer"
          >
            Back to Map
          </button>
        </div>
      </div>
    </div>
  );
};
