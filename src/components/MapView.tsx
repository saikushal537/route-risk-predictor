import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocationPoint, RouteCalculationResult } from '../types';
import { CHIKKABALLAPUR_CENTER } from '../data/chikkaballapurLocations';
import { Layers, MapPin, ZoomIn, ZoomOut, AlertTriangle } from 'lucide-react';

interface MapViewProps {
  startLocation: LocationPoint | null;
  destLocation: LocationPoint | null;
  routeResult: RouteCalculationResult | null;
  activeRouteId: 'safe' | 'shortest' | 'both';
  onQuickSelectLocation?: (loc: LocationPoint) => void;
  allLocations: LocationPoint[];
}

export const MapView: React.FC<MapViewProps> = ({
  startLocation,
  destLocation,
  routeResult,
  activeRouteId,
  allLocations,
  onQuickSelectLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [CHIKKABALLAPUR_CENTER.lat, CHIKKABALLAPUR_CENTER.lng],
      zoom: CHIKKABALLAPUR_CENTER.zoom,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers, Polylines, Dynamic Route Hazards, and Bounds
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. District Place Markers
    allLocations.forEach((loc) => {
      const isStart = startLocation?.id === loc.id;
      const isDest = destLocation?.id === loc.id;
      if (isStart || isDest) return;

      const placeIcon = L.divIcon({
        className: 'custom-pin',
        html: `
          <div class="group relative flex items-center justify-center">
            <div class="w-3.5 h-3.5 bg-slate-600 border-2 border-white rounded-full shadow hover:scale-125 transition-transform cursor-pointer hover:bg-blue-600"></div>
          </div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: placeIcon });
      marker.bindTooltip(
        `<b>${loc.name}</b><br/><span style="color:#64748b;font-size:11px">${loc.description}</span>`,
        { direction: 'top', offset: [0, -6] }
      );

      marker.on('click', () => {
        if (onQuickSelectLocation) {
          onQuickSelectLocation(loc);
        }
      });

      layerGroup.addLayer(marker);
    });

    // 2. Start Marker (Green Pin 'A')
    if (startLocation) {
      const startIcon = L.divIcon({
        className: 'custom-pin',
        html: `
          <div class="relative flex flex-col items-center cursor-pointer">
            <div class="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-lg border-2 border-white ring-2 ring-emerald-300">
              A
            </div>
            <div class="w-2 h-2 -mt-1 rotate-45 bg-emerald-600 border-r border-b border-white"></div>
            <span class="mt-0.5 bg-slate-900/95 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md shadow-md border border-slate-700 whitespace-nowrap">
              ${startLocation.name}
            </span>
          </div>
        `,
        iconSize: [32, 42],
        iconAnchor: [16, 36],
      });
      layerGroup.addLayer(
        L.marker([startLocation.lat, startLocation.lng], { icon: startIcon })
      );
    }

    // 3. Destination Marker (Red Pin 'B')
    if (destLocation) {
      const destIcon = L.divIcon({
        className: 'custom-pin',
        html: `
          <div class="relative flex flex-col items-center cursor-pointer">
            <div class="flex items-center justify-center w-8 h-8 rounded-full bg-rose-600 text-white font-bold text-xs shadow-lg border-2 border-white ring-2 ring-rose-300">
              B
            </div>
            <div class="w-2 h-2 -mt-1 rotate-45 bg-rose-600 border-r border-b border-white"></div>
            <span class="mt-0.5 bg-slate-900/95 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md shadow-md border border-slate-700 whitespace-nowrap">
              ${destLocation.name}
            </span>
          </div>
        `,
        iconSize: [32, 42],
        iconAnchor: [16, 36],
      });
      layerGroup.addLayer(
        L.marker([destLocation.lat, destLocation.lng], { icon: destIcon })
      );
    }

    // 4. Route Polylines
    if (routeResult) {
      const bounds = L.latLngBounds([]);

      // (a) Shortest / Direct Route (Blue)
      if (activeRouteId === 'shortest' || activeRouteId === 'both') {
        const shortestCoords = routeResult.shortestRoute.geometry;
        if (shortestCoords.length > 0) {
          layerGroup.addLayer(
            L.polyline(shortestCoords, {
              color: '#1e40af',
              weight: 7,
              opacity: 0.35,
            })
          );

          const shortestLine = L.polyline(shortestCoords, {
            color: '#2563eb',
            weight: 5,
            opacity: 0.9,
            dashArray: activeRouteId === 'both' ? '8, 8' : undefined,
          });
          shortestLine.bindTooltip(
            `<b>${routeResult.shortestRoute.title}</b><br/>Distance: ${routeResult.shortestRoute.distanceKm} km | Time: ${routeResult.shortestRoute.durationMins} mins<br/>Risk Score: ${routeResult.shortestRoute.riskScore}/100 (${routeResult.shortestRoute.riskLevel.toUpperCase()})`,
            { sticky: true }
          );
          layerGroup.addLayer(shortestLine);

          shortestCoords.forEach((pt) => bounds.extend(pt));
        }
      }

      // (b) Safer Route Alternative (Green)
      if (activeRouteId === 'safe' || activeRouteId === 'both') {
        const safeCoords = routeResult.safeRoute.geometry;
        if (safeCoords.length > 0) {
          layerGroup.addLayer(
            L.polyline(safeCoords, {
              color: '#065f46',
              weight: 8,
              opacity: 0.35,
            })
          );

          const safeLine = L.polyline(safeCoords, {
            color: '#10b981',
            weight: 6,
            opacity: 0.95,
          });
          safeLine.bindTooltip(
            `<b>${routeResult.safeRoute.title}</b><br/>Distance: ${routeResult.safeRoute.distanceKm} km | Time: ${routeResult.safeRoute.durationMins} mins<br/>Risk Score: ${routeResult.safeRoute.riskScore}/100 (${routeResult.safeRoute.riskLevel.toUpperCase()})`,
            { sticky: true }
          );
          layerGroup.addLayer(safeLine);

          safeCoords.forEach((pt) => bounds.extend(pt));
        }
      }

      // (c) Highlight High (61-100) and Medium (31-60) risk segments on shortest route
      if (activeRouteId !== 'safe') {
        routeResult.shortestRoute.segments.forEach((seg) => {
          if (seg.riskLevel === 'high' || seg.riskLevel === 'medium') {
            const riskColor = seg.riskLevel === 'high' ? '#ef4444' : '#f59e0b';
            const riskSegment = L.polyline([seg.startCoord, seg.endCoord], {
              color: riskColor,
              weight: 8,
              opacity: 0.78,
            });
            riskSegment.bindTooltip(
              `<b>${seg.riskLevel.toUpperCase()} RISK (${seg.riskScore}/100)</b><br/>${seg.name}<br/>P:${seg.riskBreakdown.potholeRisk} A:${seg.riskBreakdown.accidentRisk} C:${seg.riskBreakdown.congestionRisk} W:${seg.riskBreakdown.weatherRisk}`,
              { sticky: true }
            );
            layerGroup.addLayer(riskSegment);
          }
        });
      }

      // 5. Dynamic Route-Anchored Simulated Hazard Markers
      routeResult.activeHazards.forEach((hz) => {
        const bgClass =
          hz.severity === 'high'
            ? 'bg-rose-600 pulse-hazard'
            : 'bg-amber-500 animate-pulse';

        const iconSvg =
          hz.type === 'closure'
            ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path>'
            : hz.type === 'fog' || hz.type === 'rain'
            ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 00-9.78 2.096A4.001 4.001 0 003 15z"></path>'
            : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>';

        const hzIcon = L.divIcon({
          className: 'custom-pin',
          html: `
            <div class="flex items-center justify-center w-8 h-8 rounded-full ${bgClass} text-white shadow-lg border-2 border-white">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">${iconSvg}</svg>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const hzMarker = L.marker([hz.lat, hz.lng], { icon: hzIcon });
        hzMarker.bindTooltip(
          `<b>${hz.title}</b><br/><span style="font-size:11px;color:#475569">${hz.description}</span>`,
          { direction: 'top' }
        );
        layerGroup.addLayer(hzMarker);
        bounds.extend([hz.lat, hz.lng]);
      });

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      }
    } else if (startLocation && destLocation) {
      const bounds = L.latLngBounds([
        [startLocation.lat, startLocation.lng],
        [destLocation.lat, destLocation.lng],
      ]);
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
    }
  }, [
    startLocation,
    destLocation,
    routeResult,
    activeRouteId,
    allLocations,
    onQuickSelectLocation,
  ]);

  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleResetCenter = () => {
    mapInstanceRef.current?.setView(
      [CHIKKABALLAPUR_CENTER.lat, CHIKKABALLAPUR_CENTER.lng],
      CHIKKABALLAPUR_CENTER.zoom
    );
  };

  const hasActiveHazards = Boolean(routeResult && routeResult.activeHazards.length > 0);

  return (
    <div className="relative w-full h-full min-h-[460px] md:min-h-[560px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-inner bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Floating Map Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
          className="w-9 h-9 rounded-lg bg-white/95 backdrop-blur-sm text-slate-700 shadow-md border border-slate-200/80 flex items-center justify-center hover:bg-slate-50 transition active:scale-95 cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="w-9 h-9 rounded-lg bg-white/95 backdrop-blur-sm text-slate-700 shadow-md border border-slate-200/80 flex items-center justify-center hover:bg-slate-50 transition active:scale-95 cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetCenter}
          title="Recenter on Chikkaballapur"
          aria-label="Recenter on Chikkaballapur"
          className="w-9 h-9 rounded-lg bg-white/95 backdrop-blur-sm text-slate-700 shadow-md border border-slate-200/80 flex items-center justify-center hover:bg-slate-50 transition active:scale-95 cursor-pointer"
        >
          <MapPin className="w-4 h-4 text-blue-600" />
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-200/80 text-xs">
        <div className="font-semibold text-slate-900 mb-1.5 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-blue-600" />
          <span>Map Legend</span>
        </div>
        <div className="flex flex-col gap-1.5 text-slate-700">
          <div className="flex items-center gap-2">
            <span className="w-4 h-1 rounded bg-[#2563eb]"></span>
            <span>Shortest Route (Blue)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-1 rounded bg-[#10b981]"></span>
            <span>Safer Alternative (Green)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-1 rounded bg-[#ef4444]"></span>
            <span>High Risk (61–100)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-1 rounded bg-[#f59e0b]"></span>
            <span>Medium Risk (31–60)</span>
          </div>
          {hasActiveHazards && (
            <div className="flex items-center gap-2 pt-1 border-t border-slate-100 text-rose-600 font-medium">
              <AlertTriangle className="w-3 h-3" />
              <span>Simulated Hazard Marker</span>
            </div>
          )}
        </div>
      </div>

      {/* Chikkaballapur District Badge */}
      <div className="absolute top-4 left-4 z-20 hidden sm:flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-slate-200/80 text-xs font-medium text-slate-700">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>Chikkaballapur District, Karnataka</span>
      </div>
    </div>
  );
};
