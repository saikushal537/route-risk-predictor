import React, { useEffect, useState } from 'react';
import { HazardScenario } from '../types';
import {
  X,
  CloudRain,
  CloudFog,
  Waves,
  Cone,
  Ban,
  RotateCcw,
  CheckCircle,
  AlertOctagon,
  Gauge,
  AlertTriangle,
  Construction,
} from 'lucide-react';

interface HazardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHazards: HazardScenario;
  onApplyScenario: (scenario: HazardScenario, message: string) => void;
  onResetScenario: () => void;
}

const EMPTY_HAZARDS: HazardScenario = {
  potholes: false,
  accidentProne: false,
  trafficCongestion: false,
  heavyRain: false,
  fogPoorVisibility: false,
  slipperyRoad: false,
  roadObstacle: false,
  roadClosure: false,
};

export const HazardModal: React.FC<HazardModalProps> = ({
  isOpen,
  onClose,
  currentHazards,
  onApplyScenario,
  onResetScenario,
}) => {
  const [hazards, setHazards] = useState<HazardScenario>({ ...currentHazards });

  // Keep modal toggles synced with active parent state whenever opened
  useEffect(() => {
    if (isOpen) {
      setHazards({ ...currentHazards });
    }
  }, [isOpen, currentHazards]);

  if (!isOpen) return null;

  const toggleHazard = (key: keyof HazardScenario) => {
    setHazards((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleApply = () => {
    const activeList: string[] = [];
    if (hazards.potholes) activeList.push('Potholes');
    if (hazards.accidentProne) activeList.push('Accident Zone');
    if (hazards.trafficCongestion) activeList.push('Traffic Congestion');
    if (hazards.heavyRain) activeList.push('Heavy Rain');
    if (hazards.fogPoorVisibility) activeList.push('Fog / Poor Visibility');
    if (hazards.slipperyRoad) activeList.push('Slippery Road');
    if (hazards.roadObstacle) activeList.push('Road Obstacle');
    if (hazards.roadClosure) activeList.push('Road Closure');

    const message =
      activeList.length > 0
        ? `Applied simulated hazards: ${activeList.join(', ')}. Risk score (0.30P + 0.30A + 0.20C + 0.20W) and routes updated.`
        : 'All simulated hazards cleared. Normal baseline road conditions restored.';

    onApplyScenario(hazards, message);
    onClose();
  };

  const handleReset = () => {
    setHazards({ ...EMPTY_HAZARDS });
    onResetScenario();
    onClose();
  };

  const applyPreset = (presetName: 'nandi-fog' | 'monsoon-potholes' | 'urban-rush' | 'closure-detour') => {
    if (presetName === 'nandi-fog') {
      setHazards({
        ...EMPTY_HAZARDS,
        fogPoorVisibility: true,
        slipperyRoad: true,
      });
    } else if (presetName === 'monsoon-potholes') {
      setHazards({
        ...EMPTY_HAZARDS,
        potholes: true,
        heavyRain: true,
        slipperyRoad: true,
      });
    } else if (presetName === 'urban-rush') {
      setHazards({
        ...EMPTY_HAZARDS,
        accidentProne: true,
        trafficCongestion: true,
      });
    } else if (presetName === 'closure-detour') {
      setHazards({
        ...EMPTY_HAZARDS,
        roadObstacle: true,
        roadClosure: true,
      });
    }
  };

  const activeCount = (Object.keys(EMPTY_HAZARDS) as Array<keyof HazardScenario>).filter(
    (k) => Boolean(hazards[k])
  ).length;

  const hazardItems: Array<{
    key: keyof HazardScenario;
    title: string;
    subtitle: string;
    weightTag: string;
    icon: React.ReactNode;
    activeClass: string;
    iconActiveClass: string;
    checkboxClass: string;
  }> = [
    {
      key: 'potholes',
      title: 'Potholes & Damaged Surface',
      subtitle: 'Uneven asphalt and surface craters along state/rural stretches',
      weightTag: 'P (0.30)',
      icon: <Construction className="w-5 h-5" />,
      activeClass: 'bg-orange-50 border-orange-400 shadow-sm',
      iconActiveClass: 'bg-orange-600 text-white',
      checkboxClass: 'accent-orange-600',
    },
    {
      key: 'accidentProne',
      title: 'Accident Hotspot / Collision Risk',
      subtitle: 'High-incident intersection or blind curve warning',
      weightTag: 'A (0.30)',
      icon: <AlertTriangle className="w-5 h-5" />,
      activeClass: 'bg-rose-50 border-rose-400 shadow-sm',
      iconActiveClass: 'bg-rose-600 text-white',
      checkboxClass: 'accent-rose-600',
    },
    {
      key: 'trafficCongestion',
      title: 'Traffic Congestion',
      subtitle: 'Heavy market/junction bottlenecks reducing average travel speed',
      weightTag: 'C (0.20)',
      icon: <Gauge className="w-5 h-5" />,
      activeClass: 'bg-indigo-50 border-indigo-400 shadow-sm',
      iconActiveClass: 'bg-indigo-600 text-white',
      checkboxClass: 'accent-indigo-600',
    },
    {
      key: 'heavyRain',
      title: 'Heavy Rain',
      subtitle: 'Monsoon downpour reducing visibility and wet road grip',
      weightTag: 'W (0.20)',
      icon: <CloudRain className="w-5 h-5" />,
      activeClass: 'bg-blue-50 border-blue-400 shadow-sm',
      iconActiveClass: 'bg-blue-600 text-white',
      checkboxClass: 'accent-blue-600',
    },
    {
      key: 'fogPoorVisibility',
      title: 'Fog or Poor Visibility',
      subtitle: 'Dense hill mist (<50m sightline), common near Nandi Hills',
      weightTag: 'W (0.20)',
      icon: <CloudFog className="w-5 h-5" />,
      activeClass: 'bg-amber-50 border-amber-400 shadow-sm',
      iconActiveClass: 'bg-amber-600 text-white',
      checkboxClass: 'accent-amber-600',
    },
    {
      key: 'slipperyRoad',
      title: 'Slippery Road Surface',
      subtitle: 'Low tire traction on wet bitumen curves and gradients',
      weightTag: 'P + A',
      icon: <Waves className="w-5 h-5" />,
      activeClass: 'bg-cyan-50 border-cyan-400 shadow-sm',
      iconActiveClass: 'bg-cyan-600 text-white',
      checkboxClass: 'accent-cyan-600',
    },
    {
      key: 'roadObstacle',
      title: 'Road Obstacle',
      subtitle: 'Fallen debris or stalled heavy vehicle blocking one lane',
      weightTag: 'A + C',
      icon: <Cone className="w-5 h-5" />,
      activeClass: 'bg-orange-50 border-orange-400 shadow-sm',
      iconActiveClass: 'bg-orange-600 text-white',
      checkboxClass: 'accent-orange-600',
    },
    {
      key: 'roadClosure',
      title: 'Road Closure',
      subtitle: 'Barricaded primary stretch forcing detour routing where open links exist',
      weightTag: 'Detour',
      icon: <Ban className="w-5 h-5" />,
      activeClass: 'bg-rose-50 border-rose-500 shadow-sm',
      iconActiveClass: 'bg-rose-700 text-white',
      checkboxClass: 'accent-rose-700',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <AlertOctagon className="w-4 h-4" />
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                Simulated Hazard Scenario
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Toggle simulated hazards to test{' '}
              <span className="font-mono font-semibold text-slate-700">
                R = 0.30P + 0.30A + 0.20C + 0.20W
              </span>{' '}
              and safe route rerouting.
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

        {/* Simulated Data Disclaimer */}
        <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-900 leading-relaxed">
          <strong className="font-semibold">Simulated Hazard Data:</strong>{' '}
          All hazards below are simulated scenarios for academic evaluation and do
          not represent live real-world accident or weather feeds.
        </div>

        {/* Quick Scenario Presets */}
        <div>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
            Quick Test Scenarios:
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('monsoon-potholes')}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition cursor-pointer border border-slate-200"
            >
              Monsoon + Potholes
            </button>
            <button
              type="button"
              onClick={() => applyPreset('urban-rush')}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition cursor-pointer border border-slate-200"
            >
              Peak Congestion + Accident
            </button>
            <button
              type="button"
              onClick={() => applyPreset('nandi-fog')}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition cursor-pointer border border-slate-200"
            >
              Dense Fog + Slippery
            </button>
            <button
              type="button"
              onClick={() => applyPreset('closure-detour')}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition cursor-pointer border border-slate-200"
            >
              Road Closure Detour
            </button>
          </div>
        </div>

        {/* Hazard Toggles */}
        <div className="flex flex-col gap-2">
          {hazardItems.map((item) => {
            const isChecked = Boolean(hazards[item.key]);
            return (
              <div
                key={item.key}
                onClick={() => toggleHazard(item.key)}
                className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                  isChecked
                    ? item.activeClass
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 pr-2">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isChecked
                        ? item.iconActiveClass
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 border border-slate-200 text-slate-600">
                        {item.weightTag}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 block">
                      {item.subtitle}
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {}}
                  className={`w-5 h-5 rounded cursor-pointer pointer-events-none shrink-0 ${item.checkboxClass}`}
                />
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
          >
            <CheckCircle className="w-4 h-4" />
            <span>
              Apply Scenario {activeCount > 0 ? `(${activeCount} Active)` : ''}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
