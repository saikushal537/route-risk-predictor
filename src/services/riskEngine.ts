import {
  HazardScenario,
  RiskBreakdown,
  RiskFactor,
  RiskLevel,
  RouteSegment,
} from '../types';

export interface RiskEvaluationResult {
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  riskBreakdown: RiskBreakdown;
  factors: RiskFactor[];
  summary: string;
  modelInfo: {
    modelName: string;
    formula: string;
    isTrainedML: false;
    dataLabel: string;
  };
}

export const RISK_WEIGHTS = {
  pothole: 0.3,
  accident: 0.3,
  congestion: 0.2,
  weather: 0.2,
} as const;

export function clamp0To100(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Classifies risk score strictly per project specification:
 * 0-30 = Low Risk
 * 31-60 = Medium Risk
 * 61-100 = High Risk
 */
export function classifyRiskLevel(score: number): RiskLevel {
  if (score >= 61) return 'high';
  if (score >= 31) return 'medium';
  return 'low';
}

/**
 * Computes weighted risk formula:
 * Risk Score = (0.30 * Pothole Risk) + (0.30 * Accident Risk) + (0.20 * Congestion Risk) + (0.20 * Weather Risk)
 */
export function computeWeightedRisk(
  potholeRiskRaw: number,
  accidentRiskRaw: number,
  congestionRiskRaw: number,
  weatherRiskRaw: number
): RiskBreakdown {
  const potholeRisk = clamp0To100(potholeRiskRaw);
  const accidentRisk = clamp0To100(accidentRiskRaw);
  const congestionRisk = clamp0To100(congestionRiskRaw);
  const weatherRisk = clamp0To100(weatherRiskRaw);

  const weightedPothole = Math.round(RISK_WEIGHTS.pothole * potholeRisk * 10) / 10;
  const weightedAccident = Math.round(RISK_WEIGHTS.accident * accidentRisk * 10) / 10;
  const weightedCongestion = Math.round(RISK_WEIGHTS.congestion * congestionRisk * 10) / 10;
  const weightedWeather = Math.round(RISK_WEIGHTS.weather * weatherRisk * 10) / 10;

  const totalScore = clamp0To100(
    weightedPothole + weightedAccident + weightedCongestion + weightedWeather
  );

  return {
    potholeRisk,
    accidentRisk,
    congestionRisk,
    weatherRisk,
    weightedPothole,
    weightedAccident,
    weightedCongestion,
    weightedWeather,
    totalScore,
  };
}

/**
 * Evaluates a single road segment using the weighted formula R = 0.30P + 0.30A + 0.20C + 0.20W
 * combining simulated road characteristics and active simulated hazard scenarios.
 */
export function calculateSegmentRisk(
  roadType: RouteSegment['roadType'],
  isGhatRoad: boolean,
  hazards: HazardScenario,
  isBypassSafeCorridor: boolean = false
): {
  score: number;
  level: RiskLevel;
  breakdown: RiskBreakdown;
  factors: string[];
} {
  let p = 15; // Pothole & surface condition baseline
  let a = 15; // Accident exposure baseline
  let c = 15; // Congestion baseline
  let w = 8; // Weather baseline (clear dry daylight)
  const factors: string[] = [];

  // 1. Baseline road characteristics (Rule-based Chikkaballapur road profile)
  switch (roadType) {
    case 'National Highway (NH-44)':
      p = 12;
      a = 20;
      c = 18;
      w = 8;
      factors.push('Divided 4-lane highway with paved shoulders (low pothole & head-on exposure)');
      break;
    case 'State Highway':
      p = 26;
      a = 28;
      c = 24;
      w = 10;
      factors.push('Undivided 2-lane state highway with mixed freight & passenger traffic');
      break;
    case 'Ghat Road (Hills)':
      p = 32;
      a = 46;
      c = 22;
      w = 20;
      factors.push('Steep hill gradient and tight hairpin curves require careful speed control');
      break;
    case 'Town Main Road':
      p = 34;
      a = 30;
      c = 52;
      w = 10;
      factors.push('Urban market intersections, two-wheelers, and pedestrian crossings');
      break;
    case 'Rural Road':
      p = 50;
      a = 32;
      c = 16;
      w = 12;
      factors.push('Narrow single-lane pavement with worn edges and uneven surface');
      break;
  }

  // Slight risk attenuation when explicitly routed via major bypass/divided link
  if (isBypassSafeCorridor && roadType !== 'Ghat Road (Hills)') {
    p = Math.max(8, p - 6);
    c = Math.max(10, c - 8);
  }

  // 2. Simulated Hazard Modifiers mapped to P, A, C, W (all normalized 0-100)
  if (hazards.potholes) {
    const potholeAdd = isBypassSafeCorridor ? 28 : 48;
    p += potholeAdd;
    factors.push(`Simulated potholes & surface damage (+${potholeAdd} Pothole Risk)`);
  }

  if (hazards.slipperyRoad) {
    const slipP = isGhatRoad ? 28 : 20;
    const slipA = isGhatRoad ? 24 : 16;
    p += slipP;
    a += slipA;
    factors.push(`Simulated low-friction wet surface (+${slipP} Pothole/Surface, +${slipA} Accident Risk)`);
  }

  if (hazards.accidentProne) {
    const accAdd = isBypassSafeCorridor ? 22 : 48;
    a += accAdd;
    c += 15;
    factors.push(`Simulated accident zone / collision hotspot (+${accAdd} Accident Risk)`);
  }

  if (hazards.roadObstacle) {
    a += 38;
    c += 25;
    factors.push('Simulated lane obstruction / debris (+38 Accident, +25 Congestion Risk)');
  }

  if (hazards.trafficCongestion) {
    const congAdd = isBypassSafeCorridor ? 26 : 55;
    c += congAdd;
    a += 10;
    factors.push(`Simulated peak traffic congestion (+${congAdd} Congestion Risk)`);
  }

  if (hazards.heavyRain) {
    const rainW = isGhatRoad ? 58 : 48;
    w += rainW;
    p += 14;
    a += 12;
    factors.push(`Simulated heavy rain (+${rainW} Weather, +14 Surface, +12 Accident Risk)`);
  }

  if (hazards.fogPoorVisibility) {
    const fogW = isGhatRoad ? 65 : 50;
    w += fogW;
    a += 16;
    factors.push(`Simulated fog & poor visibility <50m (+${fogW} Weather, +16 Accident Risk)`);
  }

  if (hazards.roadClosure) {
    a = 95;
    c = 95;
    p = Math.max(p, 60);
    factors.push('Simulated road closure / barricaded segment (severely elevated Accident & Congestion Risk)');
  }

  const breakdown = computeWeightedRisk(p, a, c, w);
  const level = classifyRiskLevel(breakdown.totalScore);

  return {
    score: breakdown.totalScore,
    level,
    breakdown,
    factors,
  };
}

/**
 * Aggregates distance-weighted P, A, C, W risks across route segments and evaluates
 * the overall route score with R = 0.30P + 0.30A + 0.20C + 0.20W.
 */
export function evaluateRouteRisk(
  segments: RouteSegment[],
  hazards: HazardScenario
): RiskEvaluationResult {
  const modelInfo = {
    modelName: 'Weighted Risk Index (Rule-Based)',
    formula: 'R = 0.30P + 0.30A + 0.20C + 0.20W',
    isTrainedML: false as const,
    dataLabel: 'Simulated hazard & road-condition parameters',
  };

  if (segments.length === 0) {
    const breakdown = computeWeightedRisk(15, 15, 15, 8);
    return {
      riskScore: breakdown.totalScore,
      riskLevel: classifyRiskLevel(breakdown.totalScore),
      riskBreakdown: breakdown,
      factors: [],
      summary: 'Baseline low-risk road conditions under clear weather.',
      modelInfo,
    };
  }

  let totalDist = 0;
  let weightedP = 0;
  let weightedA = 0;
  let weightedC = 0;
  let weightedW = 0;

  segments.forEach((seg) => {
    const d = Math.max(seg.distanceKm, 0.5);
    totalDist += d;
    weightedP += seg.riskBreakdown.potholeRisk * d;
    weightedA += seg.riskBreakdown.accidentRisk * d;
    weightedC += seg.riskBreakdown.congestionRisk * d;
    weightedW += seg.riskBreakdown.weatherRisk * d;
  });

  let avgP = weightedP / totalDist;
  let avgA = weightedA / totalDist;
  let avgC = weightedC / totalDist;
  let avgW = weightedW / totalDist;

  // If any segment encounters an active closure on this route, ensure overall route reflects closure risk
  const hasClosure = segments.some((s) => s.hasHazard && hazards.roadClosure);
  if (hasClosure) {
    avgA = Math.max(avgA, 88);
    avgC = Math.max(avgC, 90);
  }

  const riskBreakdown = computeWeightedRisk(avgP, avgA, avgC, avgW);
  const riskLevel = classifyRiskLevel(riskBreakdown.totalScore);

  const factors: RiskFactor[] = [];

  if (hazards.potholes || hazards.slipperyRoad) {
    factors.push({
      factor: 'Potholes & Surface Condition (P)',
      impactScore: riskBreakdown.weightedPothole,
      category: 'pothole',
      description: `Pothole/surface risk ${riskBreakdown.potholeRisk}/100 (weighted 0.30 × P = ${riskBreakdown.weightedPothole}).`,
    });
  }

  if (hazards.accidentProne || hazards.roadObstacle || hasClosure) {
    factors.push({
      factor: 'Accident & Incident Exposure (A)',
      impactScore: riskBreakdown.weightedAccident,
      category: 'accident',
      description: `Accident/obstacle risk ${riskBreakdown.accidentRisk}/100 (weighted 0.30 × A = ${riskBreakdown.weightedAccident}).`,
    });
  }

  if (hazards.trafficCongestion || hasClosure) {
    factors.push({
      factor: 'Traffic Congestion Level (C)',
      impactScore: riskBreakdown.weightedCongestion,
      category: 'congestion',
      description: `Congestion risk ${riskBreakdown.congestionRisk}/100 (weighted 0.20 × C = ${riskBreakdown.weightedCongestion}).`,
    });
  }

  if (hazards.heavyRain || hazards.fogPoorVisibility) {
    factors.push({
      factor: 'Weather & Visibility Risk (W)',
      impactScore: riskBreakdown.weightedWeather,
      category: 'weather',
      description: `Weather risk ${riskBreakdown.weatherRisk}/100 (weighted 0.20 × W = ${riskBreakdown.weightedWeather}).`,
    });
  }

  let summary = '';
  if (riskLevel === 'high') {
    summary =
      'High Risk (61–100): Significant simulated hazards detected along this corridor. Rerouting or delaying travel is advised.';
  } else if (riskLevel === 'medium') {
    summary =
      'Medium Risk (31–60): Moderate road or weather risk present. Drive cautiously and monitor road conditions.';
  } else {
    summary =
      'Low Risk (0–30): Favorable simulated road, traffic, and weather conditions along this route.';
  }

  return {
    riskScore: riskBreakdown.totalScore,
    riskLevel,
    riskBreakdown,
    factors,
    summary,
    modelInfo,
  };
}
