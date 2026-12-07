import React, { useState } from 'react';
import { LocationPoint, RoutingPreference } from '../types';
import {
  ArrowUpDown,
  Search,
  Sparkles,
  MapPin,
  LocateFixed,
  Compass,
  X,
} from 'lucide-react';

interface RouteSearchCardProps {
  locations: LocationPoint[];
  startLocation: LocationPoint | null;
  destLocation: LocationPoint | null;
  routingPreference: RoutingPreference;
  isLoading: boolean;
  onSelectStart: (loc: LocationPoint) => void;
  onSelectDest: (loc: LocationPoint) => void;
  onSwapLocations: () => void;
  onSetPreference: (pref: RoutingPreference) => void;
  onFindRoute: () => void;
  onUseMyLocation: () => void;
  errorMessage?: string | null;
}

export const RouteSearchCard: React.FC<RouteSearchCardProps> = ({
  locations,
  startLocation,
  destLocation,
  routingPreference,
  isLoading,
  onSelectStart,
  onSelectDest,
  onSwapLocations,
  onSetPreference,
  onFindRoute,
  onUseMyLocation,
  errorMessage,
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  const handleQuickSelect = (startId: string, destId: string) => {
    const s = locations.find((l) => l.id === startId);
    const d = locations.find((l) => l.id === destId);
    if (s && d) {
      onSelectStart(s);
      onSelectDest(d);
    }
  };

  const filteredLocations = searchFilter.trim()
    ? locations.filter(
        (l) =>
          l.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          l.description.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : locations;

  // Ensure custom GPS start/dest or selected points are always visible inside dropdowns
  const startOptions = (() => {
    const list = [...filteredLocations];
    if (startLocation && !list.some((l) => l.id === startLocation.id)) {
      list.unshift(startLocation);
    }
    return list;
  })();

  const destOptions = (() => {
    const list = [...filteredLocations];
    if (destLocation && !list.some((l) => l.id === destLocation.id)) {
      list.unshift(destLocation);
    }
    return list;
  })();

  return (
    <div className="bg-white rounded-2xl p-5 shadow-xl border border-slate-200/90 flex flex-col gap-4">
      {/* Search Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Plan Safe Journey
            </h2>
            <p className="text-xs text-slate-500">
              Select source and destination in Chikkaballapur
            </p>
          </div>
        </div>

        {/* Use My Location Button */}
        <button
          type="button"
          onClick={onUseMyLocation}
          title="Use my current GPS location"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer border border-slate-200/80 active:scale-95"
        >
          <LocateFixed className="w-3.5 h-3.5 text-blue-600" />
          <span>My Location</span>
        </button>
      </div>

      {/* Location Quick Search Filter */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter Chikkaballapur places (e.g. Nandi, SJCIT, NH-44)..."
          className="w-full pl-8 pr-8 py-1.5 bg-slate-50 border border-slate-200/90 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
        {searchFilter && (
          <button
            type="button"
            onClick={() => setSearchFilter('')}
            aria-label="Clear filter"
            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Inputs Section */}
      <div className="relative flex flex-col gap-3">
        {/* Starting Location */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
            <span>Starting Location</span>
          </label>
          <div className="relative">
            <select
              value={startLocation?.id || ''}
              onChange={(e) => {
                const found =
                  locations.find((l) => l.id === e.target.value) ||
                  (startLocation?.id === e.target.value ? startLocation : undefined);
                if (found) onSelectStart(found);
              }}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition appearance-none cursor-pointer"
            >
              <option value="" disabled>
                Select starting place...
              </option>
              {startOptions.map((loc) => (
                <option key={`start-${loc.id}`} value={loc.id}>
                  {loc.name} {loc.elevationMeters ? `(${loc.elevationMeters}m)` : ''}
                </option>
              ))}
            </select>
            <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-3 pointer-events-none" />
          </div>
        </div>

        {/* Swap Locations Button */}
        <div className="flex justify-center -my-1 z-10">
          <button
            type="button"
            onClick={onSwapLocations}
            title="Swap start and destination"
            className="w-8 h-8 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:border-blue-300 transition active:scale-90 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Destination Location */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block"></span>
            <span>Destination</span>
          </label>
          <div className="relative">
            <select
              value={destLocation?.id || ''}
              onChange={(e) => {
                const found =
                  locations.find((l) => l.id === e.target.value) ||
                  (destLocation?.id === e.target.value ? destLocation : undefined);
                if (found) onSelectDest(found);
              }}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition appearance-none cursor-pointer"
            >
              <option value="" disabled>
                Select destination...
              </option>
              {destOptions.map((loc) => (
                <option key={`dest-${loc.id}`} value={loc.id}>
                  {loc.name} {loc.elevationMeters ? `(${loc.elevationMeters}m)` : ''}
                </option>
              ))}
            </select>
            <MapPin className="w-4 h-4 text-rose-600 absolute left-3 top-3 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Routing Preference Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Route Optimization Mode
        </label>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
          <button
            type="button"
            onClick={() => onSetPreference('balanced')}
            className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition cursor-pointer text-center ${
              routingPreference === 'balanced'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Balanced
          </button>
          <button
            type="button"
            onClick={() => onSetPreference('safer')}
            className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition cursor-pointer text-center ${
              routingPreference === 'safer'
                ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Safer
          </button>
          <button
            type="button"
            onClick={() => onSetPreference('fastest')}
            className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition cursor-pointer text-center ${
              routingPreference === 'fastest'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Fastest
          </button>
        </div>
      </div>

      {/* Error Message if any */}
      {errorMessage && (
        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
          {errorMessage}
        </div>
      )}

      {/* Prominent Action Button */}
      <button
        type="button"
        disabled={isLoading || !startLocation || !destLocation}
        onClick={onFindRoute}
        className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>Calculating Routes & Risk...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Find Safe Route</span>
          </>
        )}
      </button>

      {/* Quick Route Presets */}
      <div className="pt-2 border-t border-slate-100">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
          Popular Chikkaballapur Trips:
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickSelect('ckb-bus-stand', 'nandi-hills')}
            className="text-[11px] font-medium px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-md transition cursor-pointer border border-slate-200/60"
          >
            Town ➔ Nandi Hills
          </button>
          <button
            type="button"
            onClick={() => handleQuickSelect('ckb-bus-stand', 'muddenahalli')}
            className="text-[11px] font-medium px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-md transition cursor-pointer border border-slate-200/60"
          >
            Bus Stand ➔ Muddenahalli
          </button>
          <button
            type="button"
            onClick={() => handleQuickSelect('ckb-railway-station', 'chintamani')}
            className="text-[11px] font-medium px-2 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-md transition cursor-pointer border border-slate-200/60"
          >
            Railway Stn ➔ Chintamani
          </button>
        </div>
      </div>
    </div>
  );
};
