import {
  ActiveHazardMarker,
  HazardScenario,
  LocationPoint,
  RouteCalculationResult,
  RouteOption,
  RouteSegment,
  RoutingPreference,
} from '../types';
import {
  calculateSegmentRisk,
  classifyRiskLevel,
  evaluateRouteRisk,
} from './riskEngine';
import { CHIKKABALLAPUR_LOCATIONS } from '../data/chikkaballapurLocations';

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

interface GraphEdge {
  to: string;
  roadName: string;
  roadType: RouteSegment['roadType'];
  distanceKm: number;
  speedKmH: number;
  isGhat?: boolean;
  isBypassSafe?: boolean;
}

const NANDI_HAIRPINS: [number, number][] = [
  [13.3808, 77.6968],
  [13.3768, 77.6915],
  [13.3735, 77.6872],
];

// Real Chikkaballapur district road connectivity graph for Dijkstra pathfinding
const BASE_GRAPH_EDGES: Array<Omit<GraphEdge, 'to'> & { from: string; to: string }> = [
  {
    from: 'ckb-bus-stand',
    to: 'ckb-railway-station',
    roadName: 'Station Road (Chikkaballapur Town)',
    roadType: 'Town Main Road',
    distanceKm: 1.3,
    speedKmH: 26,
  },
  {
    from: 'ckb-bus-stand',
    to: 'sjcit',
    roadName: 'B.B. Road (Town Corridor)',
    roadType: 'Town Main Road',
    distanceKm: 1.9,
    speedKmH: 30,
  },
  {
    from: 'ckb-bus-stand',
    to: 'nandi-cross',
    roadName: 'NH-44 Chikkaballapur Bypass',
    roadType: 'National Highway (NH-44)',
    distanceKm: 5.4,
    speedKmH: 68,
    isBypassSafe: true,
  },
  {
    from: 'ckb-bus-stand',
    to: 'muddenahalli',
    roadName: 'Muddenahalli Interior Link Road',
    roadType: 'Rural Road',
    distanceKm: 4.3,
    speedKmH: 32,
  },
  {
    from: 'ckb-bus-stand',
    to: 'rani-cross',
    roadName: 'Sidlaghatta Road (SH-35)',
    roadType: 'State Highway',
    distanceKm: 6.8,
    speedKmH: 45,
  },
  {
    from: 'ckb-bus-stand',
    to: 'peresandra',
    roadName: 'NH-44 Northern Highway Stretch',
    roadType: 'National Highway (NH-44)',
    distanceKm: 15.0,
    speedKmH: 72,
    isBypassSafe: true,
  },
  {
    from: 'ckb-bus-stand',
    to: 'gowribidanur',
    roadName: 'Gowribidanur State Highway (SH-9)',
    roadType: 'State Highway',
    distanceKm: 30.8,
    speedKmH: 44,
  },
  {
    from: 'ckb-railway-station',
    to: 'nandi-cross',
    roadName: 'NH-44 Bypass Link',
    roadType: 'National Highway (NH-44)',
    distanceKm: 5.8,
    speedKmH: 66,
    isBypassSafe: true,
  },
  {
    from: 'ckb-railway-station',
    to: 'rani-cross',
    roadName: 'Rani Cross Approach (SH-35)',
    roadType: 'State Highway',
    distanceKm: 6.2,
    speedKmH: 45,
  },
  {
    from: 'ckb-railway-station',
    to: 'peresandra',
    roadName: 'NH-44 Peresandra Corridor',
    roadType: 'National Highway (NH-44)',
    distanceKm: 14.6,
    speedKmH: 72,
    isBypassSafe: true,
  },
  {
    from: 'sjcit',
    to: 'muddenahalli',
    roadName: 'SJCIT–Muddenahalli Road',
    roadType: 'State Highway',
    distanceKm: 3.1,
    speedKmH: 42,
  },
  {
    from: 'sjcit',
    to: 'nandi-cross',
    roadName: 'NH-44 Service & Highway Link',
    roadType: 'National Highway (NH-44)',
    distanceKm: 4.5,
    speedKmH: 64,
    isBypassSafe: true,
  },
  {
    from: 'muddenahalli',
    to: 'bhoga-nandeeshwara',
    roadName: 'Nandi Village Rural Link',
    roadType: 'Rural Road',
    distanceKm: 2.8,
    speedKmH: 30,
  },
  {
    from: 'muddenahalli',
    to: 'nandi-cross',
    roadName: 'Muddenahalli–Nandi Cross Highway Link',
    roadType: 'State Highway',
    distanceKm: 3.9,
    speedKmH: 46,
    isBypassSafe: true,
  },
  {
    from: 'nandi-cross',
    to: 'bhoga-nandeeshwara',
    roadName: 'Nandi Hills Base Approach (SH-74)',
    roadType: 'State Highway',
    distanceKm: 3.6,
    speedKmH: 46,
    isBypassSafe: true,
  },
  {
    from: 'nandi-cross',
    to: 'devanahalli',
    roadName: 'NH-44 Bangalore–Hyderabad Expressway',
    roadType: 'National Highway (NH-44)',
    distanceKm: 16.5,
    speedKmH: 76,
    isBypassSafe: true,
  },
  {
    from: 'nandi-cross',
    to: 'rani-cross',
    roadName: 'Chikkaballapur Outer Ring Corridor',
    roadType: 'State Highway',
    distanceKm: 7.4,
    speedKmH: 50,
    isBypassSafe: true,
  },
  {
    from: 'bhoga-nandeeshwara',
    to: 'nandi-hills',
    roadName: 'Nandi Hills Ghat Road (Hairpin Curves)',
    roadType: 'Ghat Road (Hills)',
    distanceKm: 8.6,
    speedKmH: 24,
    isGhat: true,
  },
  {
    from: 'rani-cross',
    to: 'sidlaghatta',
    roadName: 'SH-35 Chikkaballapur–Sidlaghatta Road',
    roadType: 'State Highway',
    distanceKm: 9.2,
    speedKmH: 48,
  },
  {
    from: 'devanahalli',
    to: 'sidlaghatta',
    roadName: 'Devanahalli–Vijayapura–Sidlaghatta Road',
    roadType: 'State Highway',
    distanceKm: 23.4,
    speedKmH: 46,
    isBypassSafe: true,
  },
  {
    from: 'sidlaghatta',
    to: 'chintamani',
    roadName: 'SH-82 Sidlaghatta–Chintamani Highway',
    roadType: 'State Highway',
    distanceKm: 21.8,
    speedKmH: 50,
  },
  {
    from: 'peresandra',
    to: 'gudibande',
    roadName: 'Peresandra–Gudibande State Road',
    roadType: 'State Highway',
    distanceKm: 13.2,
    speedKmH: 44,
  },
  {
    from: 'peresandra',
    to: 'bagepalli',
    roadName: 'NH-44 Peresandra–Bagepalli Expressway',
    roadType: 'National Highway (NH-44)',
    distanceKm: 25.6,
    speedKmH: 74,
    isBypassSafe: true,
  },
  {
    from: 'peresandra',
    to: 'gowribidanur',
    roadName: 'Peresandra–Gowribidanur Connector',
    roadType: 'State Highway',
    distanceKm: 25.0,
    speedKmH: 46,
    isBypassSafe: true,
  },
  {
    from: 'gudibande',
    to: 'bagepalli',
    roadName: 'Gudibande–Bagepalli Rural State Link',
    roadType: 'Rural Road',
    distanceKm: 16.8,
    speedKmH: 34,
  },
  {
    from: 'gudibande',
    to: 'gowribidanur',
    roadName: 'Gudibande–Gowribidanur State Road',
    roadType: 'State Highway',
    distanceKm: 21.4,
    speedKmH: 44,
  },
];

interface ResolvedGraphEdge extends GraphEdge {
  from: string;
}

function buildAdjacencyList(
  start: LocationPoint,
  dest: LocationPoint,
  allLocations: LocationPoint[]
): {
  adj: Map<string, ResolvedGraphEdge[]>;
  nodes: Map<string, LocationPoint>;
} {
  const nodes = new Map<string, LocationPoint>();
  allLocations.forEach((l) => nodes.set(l.id, l));
  nodes.set(start.id, start);
  nodes.set(dest.id, dest);

  const adj = new Map<string, ResolvedGraphEdge[]>();
  const addUndirected = (
    u: string,
    v: string,
    meta: Omit<GraphEdge, 'to'>
  ) => {
    if (!adj.has(u)) adj.set(u, []);
    if (!adj.has(v)) adj.set(v, []);
    adj.get(u)!.push({ ...meta, from: u, to: v });
    adj.get(v)!.push({ ...meta, from: v, to: u });
  };

  BASE_GRAPH_EDGES.forEach((e) => {
    addUndirected(e.from, e.to, {
      roadName: e.roadName,
      roadType: e.roadType,
      distanceKm: e.distanceKm,
      speedKmH: e.speedKmH,
      isGhat: e.isGhat,
      isBypassSafe: e.isBypassSafe,
    });
  });

  // Connect custom GPS point dynamically to nearest 2 district nodes
  const connectCustomNode = (pt: LocationPoint) => {
    if (adj.has(pt.id)) return;
    const sorted = allLocations
      .filter((l) => l.id !== pt.id)
      .map((l) => ({
        loc: l,
        dist: Math.max(0.5, calculateHaversineDistance(pt.lat, pt.lng, l.lat, l.lng)),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 2);

    sorted.forEach(({ loc, dist }) => {
      addUndirected(pt.id, loc.id, {
        roadName: `Access Road to ${loc.name}`,
        roadType: 'Town Main Road',
        distanceKm: dist,
        speedKmH: 34,
      });
    });
  };

  connectCustomNode(start);
  connectCustomNode(dest);

  return { adj, nodes };
}

interface DijkstraStepResult {
  nodeIds: string[];
  edges: ResolvedGraphEdge[];
}

function runDijkstra(
  adj: Map<string, ResolvedGraphEdge[]>,
  startId: string,
  destId: string,
  weightMode: 'shortest' | 'fastest' | 'safer',
  hazards: HazardScenario,
  blockedEdgeKey?: string | null
): DijkstraStepResult | null {
  const dist = new Map<string, number>();
  const prevNode = new Map<string, string>();
  const prevEdge = new Map<string, ResolvedGraphEdge>();
  const visited = new Set<string>();

  adj.forEach((_, key) => dist.set(key, Infinity));
  dist.set(startId, 0);

  while (true) {
    let u: string | null = null;
    let best = Infinity;
    dist.forEach((d, id) => {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    });

    if (u === null || u === destId || best === Infinity) break;
    visited.add(u);

    const neighbors = adj.get(u) || [];
    for (const edge of neighbors) {
      if (visited.has(edge.to)) continue;

      const edgePairKey = [edge.from, edge.to].sort().join('--');
      const isBlocked = blockedEdgeKey && edgePairKey === blockedEdgeKey;

      const segRisk = calculateSegmentRisk(
        edge.roadType,
        Boolean(edge.isGhat),
        {
          ...hazards,
          roadClosure: Boolean(isBlocked && hazards.roadClosure),
          roadObstacle: Boolean(isBlocked && hazards.roadObstacle),
        },
        Boolean(edge.isBypassSafe)
      );

      let cost = edge.distanceKm;
      if (weightMode === 'fastest') {
        const congestionMultiplier =
          1 + (segRisk.breakdown.congestionRisk / 100) * 0.75;
        cost = (edge.distanceKm / edge.speedKmH) * 60 * congestionMultiplier;
      } else if (weightMode === 'safer') {
        const timeMins = (edge.distanceKm / edge.speedKmH) * 60;
        const closurePenalty = isBlocked && hazards.roadClosure ? 10000 : 0;
        const obstaclePenalty = isBlocked && hazards.roadObstacle ? 45 : 0;
        // Multi-criteria risk-aware edge cost
        cost =
          edge.distanceKm * 0.65 +
          timeMins * 0.35 +
          (segRisk.score / 100) * edge.distanceKm * 3.2 +
          closurePenalty +
          obstaclePenalty;
      }

      const alt = best + cost;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prevNode.set(edge.to, u);
        prevEdge.set(edge.to, edge);
      }
    }
  }

  if (!prevNode.has(destId) && startId !== destId) return null;

  const nodeIds: string[] = [];
  const edges: ResolvedGraphEdge[] = [];
  let curr: string | undefined = destId;

  while (curr) {
    nodeIds.unshift(curr);
    const e = prevEdge.get(curr);
    if (e) edges.unshift(e);
    curr = prevNode.get(curr);
  }

  return { nodeIds, edges };
}

/**
 * Queries OSRM driving API using explicit ordered waypoints so both shortest and safe
 * corridor detours get real OpenStreetMap road geometry when online.
 */
async function fetchOSRMGeometryForWaypoints(
  waypoints: LocationPoint[],
  requestAlternatives: boolean = false
): Promise<{
  geometry: [number, number][];
  distanceKm: number;
  durationMins: number;
  alternatives: Array<{
    geometry: [number, number][];
    distanceKm: number;
    durationMins: number;
  }>;
} | null> {
  if (waypoints.length < 2) return null;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const coordStr = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
    const altParam = requestAlternatives && waypoints.length === 2 ? '&alternatives=3' : '';
    const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson${altParam}`;

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const data = await res.json();

    if (data.code === 'Ok' && Array.isArray(data.routes) && data.routes.length > 0) {
      const parsed = data.routes.map((r: any) => ({
        geometry: r.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]] as [number, number]),
        distanceKm: Math.max(0.5, Math.round((r.distance / 1000) * 10) / 10),
        durationMins: Math.max(2, Math.round(r.duration / 60)),
      }));

      return {
        geometry: parsed[0].geometry,
        distanceKm: parsed[0].distanceKm,
        durationMins: parsed[0].durationMins,
        alternatives: parsed,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function buildFallbackGeometryFromNodes(
  nodeIds: string[],
  nodes: Map<string, LocationPoint>
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < nodeIds.length; i++) {
    const curr = nodes.get(nodeIds[i]);
    if (!curr) continue;
    pts.push([curr.lat, curr.lng]);

    if (i < nodeIds.length - 1) {
      const next = nodes.get(nodeIds[i + 1]);
      if (!next) continue;

      // Insert real Nandi ghat hairpin bends if traversing between Nandi base and summit
      const isAscendingNandi =
        curr.id === 'bhoga-nandeeshwara' && next.id === 'nandi-hills';
      const isDescendingNandi =
        curr.id === 'nandi-hills' && next.id === 'bhoga-nandeeshwara';
      if (isAscendingNandi) {
        pts.push(...NANDI_HAIRPINS);
      } else if (isDescendingNandi) {
        pts.push(...NANDI_HAIRPINS.slice().reverse());
      }
    }
  }
  return pts;
}

function buildSegmentsFromGraphEdges(
  edges: ResolvedGraphEdge[],
  nodes: Map<string, LocationPoint>,
  geometry: [number, number][],
  hazards: HazardScenario,
  blockedEdgeKey: string | null,
  isSafeAlternative: boolean
): RouteSegment[] {
  if (edges.length === 0) return [];

  const totalGeomPts = geometry.length;

  return edges.map((edge, idx) => {
    const fromLoc = nodes.get(edge.from);
    const toLoc = nodes.get(edge.to);

    // Slice approximate geometry endpoints for map highlighting
    const startIdx = Math.min(
      totalGeomPts - 1,
      Math.floor((idx / edges.length) * (totalGeomPts - 1))
    );
    const endIdx = Math.min(
      totalGeomPts - 1,
      Math.max(startIdx + 1, Math.floor(((idx + 1) / edges.length) * (totalGeomPts - 1)))
    );

    const startCoord: [number, number] =
      geometry[startIdx] || [fromLoc?.lat ?? 13.4355, fromLoc?.lng ?? 77.7275];
    const endCoord: [number, number] =
      geometry[endIdx] || [toLoc?.lat ?? 13.4355, toLoc?.lng ?? 77.7275];

    const edgeKey = [edge.from, edge.to].sort().join('--');
    const isBlockedSegment = blockedEdgeKey === edgeKey;

    const segHazards: HazardScenario = {
      ...hazards,
      roadClosure: Boolean(hazards.roadClosure && isBlockedSegment && !isSafeAlternative),
      roadObstacle: Boolean(hazards.roadObstacle && isBlockedSegment && !isSafeAlternative),
    };

    const risk = calculateSegmentRisk(
      edge.roadType,
      Boolean(edge.isGhat),
      segHazards,
      Boolean(edge.isBypassSafe && isSafeAlternative)
    );

    const congestionSlowdown =
      1 + (risk.breakdown.congestionRisk / 100) * 0.45 + (hazards.heavyRain ? 0.12 : 0);
    const durationMins = Math.max(
      2,
      Math.round((edge.distanceKm / edge.speedKmH) * 60 * congestionSlowdown)
    );

    const hasHazard =
      isBlockedSegment ||
      Boolean(edge.isGhat && hazards.fogPoorVisibility) ||
      hazards.potholes ||
      hazards.accidentProne ||
      hazards.trafficCongestion ||
      hazards.heavyRain ||
      hazards.slipperyRoad;

    return {
      name: edge.roadName,
      distanceKm: edge.distanceKm,
      durationMins,
      roadType: edge.roadType,
      riskScore: risk.score,
      riskLevel: risk.level,
      riskBreakdown: risk.breakdown,
      factors: risk.factors,
      startCoord,
      endCoord,
      hasHazard,
    };
  });
}

function buildDynamicHazardMarkers(
  shortestRouteGeom: [number, number][],
  shortestSegments: RouteSegment[],
  hazards: HazardScenario
): ActiveHazardMarker[] {
  const markers: ActiveHazardMarker[] = [];
  if (shortestRouteGeom.length < 2) return markers;

  const pickPointAtRatio = (ratio: number): [number, number] => {
    const idx = Math.min(
      shortestRouteGeom.length - 1,
      Math.max(0, Math.floor((shortestRouteGeom.length - 1) * ratio))
    );
    return shortestRouteGeom[idx];
  };

  // Pick midpoints on the actual route so hazard markers match user-chosen corridors
  const midPoint =
    shortestSegments.length > 0
      ? shortestSegments[Math.floor(shortestSegments.length / 2)].startCoord
      : pickPointAtRatio(0.5);

  if (hazards.roadClosure) {
    const pt = pickPointAtRatio(0.45);
    markers.push({
      id: 'sim-closure',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Road Closure',
      severity: 'high',
      description: 'Direct corridor simulated as barricaded; safe route computes an open detour.',
      type: 'closure',
    });
  }

  if (hazards.roadObstacle) {
    const pt = pickPointAtRatio(0.55);
    markers.push({
      id: 'sim-obstacle',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Road Obstacle',
      severity: 'high',
      description: 'Simulated lane obstruction / debris increasing Accident & Congestion Risk.',
      type: 'obstacle',
    });
  }

  if (hazards.potholes) {
    const pt = pickPointAtRatio(0.32);
    markers.push({
      id: 'sim-pothole',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Pothole Zone (P)',
      severity: 'medium',
      description: 'Simulated damaged asphalt raising Pothole Risk (weight 0.30).',
      type: 'pothole',
    });
  }

  if (hazards.accidentProne) {
    const pt = pickPointAtRatio(0.65);
    markers.push({
      id: 'sim-accident',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Accident Hotspot (A)',
      severity: 'high',
      description: 'Simulated high-incident intersection raising Accident Risk (weight 0.30).',
      type: 'accident',
    });
  }

  if (hazards.trafficCongestion) {
    const pt = pickPointAtRatio(0.25);
    markers.push({
      id: 'sim-congestion',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Traffic Congestion (C)',
      severity: 'medium',
      description: 'Simulated slow traffic raising Congestion Risk (weight 0.20) & travel time.',
      type: 'congestion',
    });
  }

  if (hazards.fogPoorVisibility) {
    const ghatSeg = shortestSegments.find((s) => s.roadType === 'Ghat Road (Hills)');
    const pt = ghatSeg ? ghatSeg.startCoord : pickPointAtRatio(0.75);
    markers.push({
      id: 'sim-fog',
      lat: pt[0],
      lng: pt[1],
      title: 'Simulated Dense Fog (W)',
      severity: 'high',
      description: 'Simulated visibility <50m raising Weather Risk (weight 0.20).',
      type: 'fog',
    });
  }

  if (hazards.heavyRain || hazards.slipperyRoad) {
    markers.push({
      id: 'sim-rain',
      lat: midPoint[0],
      lng: midPoint[1],
      title: hazards.heavyRain ? 'Simulated Heavy Rain (W)' : 'Simulated Slippery Road',
      severity: hazards.heavyRain ? 'high' : 'medium',
      description: 'Simulated wet pavement reducing traction and raising Weather/Surface Risk.',
      type: hazards.heavyRain ? 'rain' : 'slippery',
    });
  }

  return markers;
}

export async function calculateRoutes(
  start: LocationPoint,
  dest: LocationPoint,
  preference: RoutingPreference = 'balanced',
  hazards: HazardScenario = {
    potholes: false,
    accidentProne: false,
    trafficCongestion: false,
    heavyRain: false,
    fogPoorVisibility: false,
    slipperyRoad: false,
    roadObstacle: false,
    roadClosure: false,
  }
): Promise<RouteCalculationResult> {
  if (start.id === dest.id) {
    throw new Error('Start and destination locations must be different.');
  }

  const { adj, nodes } = buildAdjacencyList(start, dest, CHIKKABALLAPUR_LOCATIONS);

  // 1. Dijkstra Shortest Path (or Fastest Path when preference === 'fastest')
  const primaryMode = preference === 'fastest' ? 'fastest' : 'shortest';
  const shortestPath = runDijkstra(adj, start.id, dest.id, primaryMode, hazards);
  if (!shortestPath || shortestPath.edges.length === 0) {
    throw new Error('Unable to find a connecting road path between the selected locations.');
  }

  // Pick a representative middle edge on the shortest path as the simulated closure/obstacle target
  const targetEdge =
    shortestPath.edges[Math.floor(shortestPath.edges.length / 2)] ||
    shortestPath.edges[0];
  const blockedEdgeKey = [targetEdge.from, targetEdge.to].sort().join('--');

  // 2. Dijkstra Risk-Aware Path (avoids closure and high-risk interior/rural segments)
  const safePath =
    runDijkstra(adj, start.id, dest.id, 'safer', hazards, blockedEdgeKey) || shortestPath;

  const shortestWaypoints = shortestPath.nodeIds
    .map((id) => nodes.get(id))
    .filter((n): n is LocationPoint => Boolean(n));
  const safeWaypoints = safePath.nodeIds
    .map((id) => nodes.get(id))
    .filter((n): n is LocationPoint => Boolean(n));

  // Fetch real OSRM road geometries in parallel
  const [osrmDirect, osrmSafeWaypoints] = await Promise.all([
    fetchOSRMGeometryForWaypoints([start, dest], true),
    safePath.nodeIds.join(',') !== shortestPath.nodeIds.join(',')
      ? fetchOSRMGeometryForWaypoints(safeWaypoints, false)
      : Promise.resolve(null),
  ]);

  let dataSource: RouteCalculationResult['dataSource'] = 'Chikkaballapur District Graph';

  // Shortest geometry & metrics
  let shortestGeometry = buildFallbackGeometryFromNodes(shortestPath.nodeIds, nodes);
  let shortestDistKm = Math.round(
    shortestPath.edges.reduce((acc, e) => acc + e.distanceKm, 0) * 10
  ) / 10;

  if (osrmDirect) {
    dataSource = 'OSRM Live Routing';
    shortestGeometry = osrmDirect.geometry;
    shortestDistKm = osrmDirect.distanceKm;
  }

  // Safe geometry & metrics
  const sameGraphPath = safePath.nodeIds.join(',') === shortestPath.nodeIds.join(',');
  let safeGeometry = buildFallbackGeometryFromNodes(safePath.nodeIds, nodes);
  let safeDistKm = Math.round(
    safePath.edges.reduce((acc, e) => acc + e.distanceKm, 0) * 10
  ) / 10;

  if (osrmSafeWaypoints) {
    dataSource = 'OSRM Live Routing';
    safeGeometry = osrmSafeWaypoints.geometry;
    safeDistKm = osrmSafeWaypoints.distanceKm;
  } else if (
    sameGraphPath &&
    osrmDirect &&
    osrmDirect.alternatives.length > 1
  ) {
    // Use OSRM's second real road alternative if Dijkstra used the same nodes
    const alt = osrmDirect.alternatives[1];
    safeGeometry = alt.geometry;
    safeDistKm = alt.distanceKm;
  } else if (sameGraphPath && osrmDirect) {
    safeGeometry = osrmDirect.geometry;
    safeDistKm = osrmDirect.distanceKm;
  }

  // Build segments & run weighted risk formula R = 0.30P + 0.30A + 0.20C + 0.20W
  const shortestSegments = buildSegmentsFromGraphEdges(
    shortestPath.edges,
    nodes,
    shortestGeometry,
    hazards,
    blockedEdgeKey,
    false
  );

  const safeSegments = buildSegmentsFromGraphEdges(
    safePath.edges,
    nodes,
    safeGeometry,
    hazards,
    blockedEdgeKey,
    true
  );

  // Sum realistic segment durations (scaled proportionally if OSRM distance differs)
  const graphShortDist = Math.max(
    0.5,
    shortestPath.edges.reduce((a, e) => a + e.distanceKm, 0)
  );
  const graphShortMins = shortestSegments.reduce((a, s) => a + s.durationMins, 0);
  const shortestMins = osrmDirect
    ? Math.max(
        osrmDirect.durationMins,
        Math.round(
          osrmDirect.durationMins *
            (1 + (shortestSegments[0]?.riskBreakdown.congestionRisk ?? 15) / 250)
        )
      )
    : Math.max(3, Math.round(graphShortMins * (shortestDistKm / graphShortDist)));

  const graphSafeDist = Math.max(
    0.5,
    safePath.edges.reduce((a, e) => a + e.distanceKm, 0)
  );
  const graphSafeMins = safeSegments.reduce((a, s) => a + s.durationMins, 0);
  const safeMins = osrmSafeWaypoints
    ? Math.max(
        osrmSafeWaypoints.durationMins,
        Math.round(
          osrmSafeWaypoints.durationMins *
            (1 + (safeSegments[0]?.riskBreakdown.congestionRisk ?? 15) / 300)
        )
      )
    : sameGraphPath && osrmDirect && osrmDirect.alternatives.length > 1
    ? osrmDirect.alternatives[1].durationMins
    : Math.max(3, Math.round(graphSafeMins * (safeDistKm / graphSafeDist)));

  const shortestEvaluation = evaluateRouteRisk(shortestSegments, hazards);
  const safeEvaluation = evaluateRouteRisk(safeSegments, {
    ...hazards,
    roadClosure:
      hazards.roadClosure &&
      safePath.edges.some((e) => [e.from, e.to].sort().join('--') === blockedEdgeKey),
    roadObstacle:
      hazards.roadObstacle &&
      safePath.edges.some((e) => [e.from, e.to].sort().join('--') === blockedEdgeKey),
  });

  const safeAvoidedClosure =
    hazards.roadClosure &&
    !safePath.edges.some((e) => [e.from, e.to].sort().join('--') === blockedEdgeKey);

  const safeScore = safeEvaluation.riskScore;
  const shortestScore = shortestEvaluation.riskScore;
  const riskDifference = shortestScore - safeScore;

  // Honest recommendation logic
  let recommendedRouteId: 'safe-route' | 'shortest-route' = 'shortest-route';
  let hasMeaningfulAlternative = false;
  let whyRecommended = '';
  let comparisonSummary = '';

  if (hazards.roadClosure && safeAvoidedClosure) {
    recommendedRouteId = 'safe-route';
    hasMeaningfulAlternative = true;
    whyRecommended =
      'Primary shortest path encounters the simulated road closure. The AI Safe Route bypasses the closed stretch using an open district corridor.';
    comparisonSummary = `Detour active: Safe Route avoids the closure with ${safeScore}/100 risk (${riskDifference} pts lower than blocked path).`;
  } else if (hazards.roadClosure && !safeAvoidedClosure) {
    recommendedRouteId = 'shortest-route';
    hasMeaningfulAlternative = false;
    whyRecommended =
      'No open alternate corridor exists in the district graph between these two points (single connecting link, e.g., Nandi Hills ghat ascent). Delay travel until cleared.';
    comparisonSummary =
      'Single-corridor destination: Both routes share the affected stretch with High Risk.';
  } else if (riskDifference >= 4 && preference !== 'fastest') {
    recommendedRouteId = 'safe-route';
    hasMeaningfulAlternative = true;
    whyRecommended = `Lowers predicted Risk Score by ${riskDifference} points (${shortestScore} → ${safeScore}) by favoring wider highway corridors with lower pothole, congestion, and accident exposure.`;
    comparisonSummary = `Safe Route reduces Risk Score from ${shortestScore}/100 to ${safeScore}/100 (${
      safeDistKm > shortestDistKm
        ? `+${Math.round((safeDistKm - shortestDistKm) * 10) / 10} km`
        : 'similar distance'
    }).`;
  } else if (preference === 'fastest' && shortestMins <= safeMins && shortestScore < 61) {
    recommendedRouteId = 'shortest-route';
    hasMeaningfulAlternative = riskDifference >= 4;
    whyRecommended =
      'Fastest mode selected and risk remains within Low/Medium bounds; direct route saves travel time.';
    comparisonSummary = `Fastest path takes ${shortestMins} mins with Risk Score ${shortestScore}/100 (${classifyRiskLevel(shortestScore).toUpperCase()}).`;
  } else {
    recommendedRouteId = 'shortest-route';
    hasMeaningfulAlternative = false;
    whyRecommended =
      'Both routes share the same primary Chikkaballapur corridor or show negligible risk difference under current conditions.';
    comparisonSummary =
      'No safer detour needed: shortest route already matches the optimal safety profile.';
  }

  const safetyAdvice: string[] = [];
  if (hazards.fogPoorVisibility) {
    safetyAdvice.push('Use low-beam fog lamps and maintain a 4-second following gap (<50m sightline).');
  }
  if (hazards.heavyRain || hazards.slipperyRoad) {
    safetyAdvice.push('Reduce speed by 20 km/h on wet asphalt and avoid hard braking in turns.');
  }
  if (hazards.potholes) {
    safetyAdvice.push('Watch for uneven pavement edges and potholes along rural/state links.');
  }
  if (hazards.accidentProne || hazards.roadObstacle) {
    safetyAdvice.push('Approach junctions cautiously and stay alert for stalled vehicles or lane debris.');
  }
  if (start.id === 'nandi-hills' || dest.id === 'nandi-hills') {
    safetyAdvice.push('Use lower gear on Nandi Hills hairpin curves; do not overtake on blind bends.');
  }
  if (safetyAdvice.length === 0) {
    safetyAdvice.push('Clear baseline conditions: Follow posted speed limits and lane markings.');
  }

  const shortestRouteOption: RouteOption = {
    id: 'shortest-route',
    type: 'shortest',
    title:
      preference === 'fastest'
        ? 'Fastest / Direct Route'
        : 'Shortest Distance Route',
    summary: `Via ${shortestSegments.map((s) => s.name).slice(0, 2).join(' → ')}`,
    distanceKm: shortestDistKm,
    durationMins: shortestMins,
    riskScore: shortestScore,
    riskLevel: shortestEvaluation.riskLevel,
    riskBreakdown: shortestEvaluation.riskBreakdown,
    color: '#2563eb',
    geometry: shortestGeometry,
    segments: shortestSegments,
    riskFactors: shortestEvaluation.factors,
    whyRecommended: recommendedRouteId === 'shortest-route' ? whyRecommended : undefined,
    safetyAdvice,
    roadClosureEncountered: hazards.roadClosure,
    modelInfo: shortestEvaluation.modelInfo,
  };

  const safeRouteOption: RouteOption = {
    id: 'safe-route',
    type: 'safe',
    title: hasMeaningfulAlternative
      ? 'Safer Route Alternative'
      : 'Alternate Corridor Check',
    summary: `Via ${safeSegments.map((s) => s.name).slice(0, 2).join(' → ')}`,
    distanceKm: safeDistKm,
    durationMins: safeMins,
    riskScore: safeScore,
    riskLevel: safeEvaluation.riskLevel,
    riskBreakdown: safeEvaluation.riskBreakdown,
    color: '#10b981',
    geometry: safeGeometry,
    segments: safeSegments,
    riskFactors: safeEvaluation.factors,
    whyRecommended: recommendedRouteId === 'safe-route' ? whyRecommended : undefined,
    safetyAdvice,
    roadClosureEncountered: hazards.roadClosure && !safeAvoidedClosure,
    modelInfo: safeEvaluation.modelInfo,
  };

  const activeHazards = buildDynamicHazardMarkers(
    shortestGeometry,
    shortestSegments,
    hazards
  );

  return {
    start,
    destination: dest,
    preference,
    hazardScenario: hazards,
    safeRoute: safeRouteOption,
    shortestRoute: shortestRouteOption,
    recommendedRouteId,
    hasMeaningfulAlternative,
    comparisonSummary,
    activeHazards,
    calculatedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    dataSource,
  };
}
