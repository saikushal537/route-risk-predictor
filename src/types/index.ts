export interface LocationPoint {
  id: string;
  name: string;
  localName?: string;
  category: 'transit' | 'education' | 'attraction' | 'town' | 'heritage';
  lat: number;
  lng: number;
  description: string;
  elevationMeters?: number;
  popular?: boolean;
}

export type RoutingPreference = 'balanced' | 'safer' | 'fastest';

export interface HazardScenario {
  potholes: boolean;
  accidentProne: boolean;
  trafficCongestion: boolean;
  heavyRain: boolean;
  fogPoorVisibility: boolean;
  slipperyRoad: boolean;
  roadObstacle: boolean;
  roadClosure: boolean;
}

export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskBreakdown {
  potholeRisk: number; // P (0 - 100)
  accidentRisk: number; // A (0 - 100)
  congestionRisk: number; // C (0 - 100)
  weatherRisk: number; // W (0 - 100)
  weightedPothole: number; // 0.30 * P
  weightedAccident: number; // 0.30 * A
  weightedCongestion: number; // 0.20 * C
  weightedWeather: number; // 0.20 * W
  totalScore: number; // round(0.30P + 0.30A + 0.20C + 0.20W)
}

export interface RiskFactor {
  factor: string;
  impactScore: number;
  category: 'pothole' | 'accident' | 'congestion' | 'weather' | 'closure';
  description: string;
}

export interface RouteSegment {
  name: string;
  distanceKm: number;
  durationMins: number;
  roadType:
    | 'National Highway (NH-44)'
    | 'State Highway'
    | 'Ghat Road (Hills)'
    | 'Town Main Road'
    | 'Rural Road';
  riskScore: number;
  riskLevel: RiskLevel;
  riskBreakdown: RiskBreakdown;
  factors: string[];
  startCoord: [number, number];
  endCoord: [number, number];
  hasHazard?: boolean;
}

export interface RouteOption {
  id: 'safe-route' | 'shortest-route';
  type: 'safe' | 'shortest';
  title: string;
  summary: string;
  distanceKm: number;
  durationMins: number;
  riskScore: number;
  riskLevel: RiskLevel;
  riskBreakdown: RiskBreakdown;
  color: string;
  geometry: [number, number][]; // [lat, lng] array
  segments: RouteSegment[];
  riskFactors: RiskFactor[];
  whyRecommended?: string;
  safetyAdvice: string[];
  roadClosureEncountered?: boolean;
  modelInfo: {
    modelName: string;
    formula: string;
    isTrainedML: false;
    dataLabel: string;
  };
}

export interface ActiveHazardMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  severity: RiskLevel;
  description: string;
  type:
    | 'pothole'
    | 'accident'
    | 'congestion'
    | 'rain'
    | 'fog'
    | 'slippery'
    | 'obstacle'
    | 'closure';
}

export interface RouteCalculationResult {
  start: LocationPoint;
  destination: LocationPoint;
  preference: RoutingPreference;
  hazardScenario: HazardScenario;
  safeRoute: RouteOption;
  shortestRoute: RouteOption;
  recommendedRouteId: 'safe-route' | 'shortest-route';
  hasMeaningfulAlternative: boolean;
  comparisonSummary: string;
  activeHazards: ActiveHazardMarker[];
  calculatedAt: string;
  dataSource: 'OSRM Live Routing' | 'Chikkaballapur District Graph';
}
