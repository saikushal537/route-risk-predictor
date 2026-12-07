/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { CHIKKABALLAPUR_LOCATIONS } from './data/chikkaballapurLocations';
import {
  HazardScenario,
  LocationPoint,
  RouteCalculationResult,
  RoutingPreference,
} from './types';
import { calculateRoutes, calculateHaversineDistance } from './services/router';
import { Navbar } from './components/Navbar';
import { RouteSearchCard } from './components/RouteSearchCard';
import { MapView } from './components/MapView';
import { ResultsPanel } from './components/ResultsPanel';
import { HazardModal } from './components/HazardModal';
import { RouteDetailsModal } from './components/RouteDetailsModal';
import { AboutModal } from './components/AboutModal';
import { CheckCircle2, X, Shield } from 'lucide-react';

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

export default function App() {
  const [locations] = useState<LocationPoint[]>(CHIKKABALLAPUR_LOCATIONS);
  const [startLocation, setStartLocation] = useState<LocationPoint | null>(
    CHIKKABALLAPUR_LOCATIONS[0] // Chikkaballapur Bus Stand
  );
  const [destLocation, setDestLocation] = useState<LocationPoint | null>(
    CHIKKABALLAPUR_LOCATIONS[4] // Muddenahalli (offers both interior link & NH-44 bypass alternative)
  );
  const [routingPreference, setRoutingPreference] =
    useState<RoutingPreference>('balanced');

  const [hazardScenario, setHazardScenario] =
    useState<HazardScenario>(EMPTY_HAZARDS);

  const [routeResult, setRouteResult] = useState<RouteCalculationResult | null>(
    null
  );
  const [activeRouteId, setActiveRouteId] = useState<
    'safe' | 'shortest' | 'both'
  >('both');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNotification, setStatusNotification] = useState<string | null>(
    null
  );

  // Modals
  const [isHazardModalOpen, setIsHazardModalOpen] = useState<boolean>(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (statusNotification) {
      const timer = setTimeout(() => {
        setStatusNotification(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [statusNotification]);

  // Execute Route Finding (supports explicit overrides to avoid stale closures)
  const handleFindRoute = useCallback(
    async (
      customHazards?: HazardScenario,
      prefOverride?: RoutingPreference,
      startOverride?: LocationPoint | null,
      destOverride?: LocationPoint | null
    ) => {
      const activeStart =
        startOverride !== undefined ? startOverride : startLocation;
      const activeDest =
        destOverride !== undefined ? destOverride : destLocation;

      if (!activeStart || !activeDest) {
        setErrorMessage('Please select both a start and destination location.');
        return;
      }
      if (activeStart.id === activeDest.id) {
        setErrorMessage(
          'Start and destination must be different. Please choose another destination.'
        );
        return;
      }

      setErrorMessage(null);
      setIsLoading(true);

      const activeHazards = customHazards || hazardScenario;
      const pref = prefOverride || routingPreference;

      try {
        const result = await calculateRoutes(
          activeStart,
          activeDest,
          pref,
          activeHazards
        );
        setRouteResult(result);
      } catch (err: any) {
        setErrorMessage(
          err?.message ||
            'Failed to calculate route across road network. Please retry.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [startLocation, destLocation, routingPreference, hazardScenario]
  );

  // Initial calculation on mount
  useEffect(() => {
    handleFindRoute();
  }, []);

  // Swap Locations & recalculate immediately
  const handleSwapLocations = () => {
    const newStart = destLocation;
    const newDest = startLocation;
    setStartLocation(newStart);
    setDestLocation(newDest);
    setErrorMessage(null);
    if (newStart && newDest && newStart.id !== newDest.id) {
      handleFindRoute(hazardScenario, routingPreference, newStart, newDest);
    }
  };

  // Geolocation Handler
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;

        let nearest = locations[0];
        let minDist = Infinity;

        locations.forEach((loc) => {
          const dist = calculateHaversineDistance(
            latitude,
            longitude,
            loc.lat,
            loc.lng
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = loc;
          }
        });

        if (minDist <= 70) {
          const userPoint: LocationPoint = {
            id: 'user-current-location',
            name: `My GPS Location (near ${nearest.name})`,
            category: 'transit',
            lat: latitude,
            lng: longitude,
            description: `Detected coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          };
          setStartLocation(userPoint);
          setStatusNotification(
            `Location detected near ${nearest.name}. Route updated.`
          );
          if (destLocation && destLocation.id !== userPoint.id) {
            handleFindRoute(hazardScenario, routingPreference, userPoint, destLocation);
          }
        } else {
          setStartLocation(locations[0]);
          setStatusNotification(
            `GPS location is outside Chikkaballapur district (${Math.round(minDist)} km away). Defaulted starting point to Chikkaballapur Bus Stand.`
          );
        }
      },
      () => {
        setErrorMessage(
          'Location permission was denied or unavailable. Please select from the dropdown.'
        );
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleApplyHazardScenario = (
    newScenario: HazardScenario,
    message: string
  ) => {
    setHazardScenario(newScenario);
    setStatusNotification(message);
    handleFindRoute(newScenario);
  };

  const handleResetHazardScenario = () => {
    setHazardScenario(EMPTY_HAZARDS);
    setStatusNotification(
      'Simulated hazards cleared. Reset to baseline road conditions.'
    );
    handleFindRoute(EMPTY_HAZARDS);
  };

  const handleQuickSelectLocation = (loc: LocationPoint) => {
    if (!startLocation) {
      setStartLocation(loc);
    } else if (startLocation.id !== loc.id) {
      setDestLocation(loc);
      handleFindRoute(hazardScenario, routingPreference, startLocation, loc);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navigation */}
      <Navbar
        isLiveRouting={routeResult?.dataSource === 'OSRM Live Routing'}
        activeHazards={hazardScenario}
        onOpenHazardModal={() => setIsHazardModalOpen(true)}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
      />

      {/* Notification Banner */}
      {statusNotification && (
        <div className="bg-blue-600 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-md flex items-center justify-between transition-all animate-in slide-in-from-top-2">
          <div className="max-w-7xl mx-auto w-full flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-200" />
            <span className="flex-1">{statusNotification}</span>
            <button
              onClick={() => setStatusNotification(null)}
              className="p-1 hover:bg-blue-700 rounded-md transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Single-Screen Experience */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Route Search Card */}
          <div className="lg:col-span-4 flex flex-col gap-4 order-2 lg:order-1">
            <RouteSearchCard
              locations={locations}
              startLocation={startLocation}
              destLocation={destLocation}
              routingPreference={routingPreference}
              isLoading={isLoading}
              onSelectStart={(loc) => {
                setStartLocation(loc);
                setErrorMessage(null);
              }}
              onSelectDest={(loc) => {
                setDestLocation(loc);
                setErrorMessage(null);
              }}
              onSwapLocations={handleSwapLocations}
              onSetPreference={(pref) => {
                setRoutingPreference(pref);
                handleFindRoute(hazardScenario, pref);
              }}
              onFindRoute={() => handleFindRoute()}
              onUseMyLocation={handleUseMyLocation}
              errorMessage={errorMessage}
            />

            {/* Quick District Safety Tip Box */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hidden sm:flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Risk Formula & Classification</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <span className="font-mono font-semibold text-slate-800">
                  R = 0.30P + 0.30A + 0.20C + 0.20W
                </span>
                <br />
                Low Risk: <strong>0–30</strong> • Medium Risk:{' '}
                <strong>31–60</strong> • High Risk: <strong>61–100</strong>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Map */}
          <div className="lg:col-span-8 h-[460px] sm:h-[540px] lg:h-[600px] order-1 lg:order-2">
            <MapView
              startLocation={startLocation}
              destLocation={destLocation}
              routeResult={routeResult}
              activeRouteId={activeRouteId}
              allLocations={locations}
              onQuickSelectLocation={handleQuickSelectLocation}
            />
          </div>
        </div>

        {/* Results Panel */}
        {routeResult && (
          <ResultsPanel
            routeResult={routeResult}
            activeRouteId={activeRouteId}
            onSetActiveRouteId={setActiveRouteId}
            onOpenDetails={() => setIsDetailsModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>AI Route Risk Predictor for Autonomous Vehicles</strong> •
            Chikkaballapur, Karnataka
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="text-blue-600 hover:underline font-semibold cursor-pointer"
            >
              Project Documentation
            </button>
            <span>•</span>
            <span>Map data © OpenStreetMap contributors</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <HazardModal
        isOpen={isHazardModalOpen}
        onClose={() => setIsHazardModalOpen(false)}
        currentHazards={hazardScenario}
        onApplyScenario={handleApplyHazardScenario}
        onResetScenario={handleResetHazardScenario}
      />

      {routeResult && (
        <RouteDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          routeResult={routeResult}
        />
      )}

      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />
    </div>
  );
}
