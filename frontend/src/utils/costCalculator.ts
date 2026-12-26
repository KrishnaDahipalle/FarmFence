import type { GatePlacement, Point2D } from '../types/fence';

export type FencePresetId = 'barbed_5' | 'wild_boar_7' | 'chain_link' | 'solar_electric';
export type SlopePresetId = 'flat' | 'gentle' | 'steep';

export interface FencePreset {
  id: FencePresetId;
  name: string;
  rows: number;
  postSpacingMeters: number;
  wirePricePerMeter: number;
  postPriceEach: number;
  labourPricePerMeter: number;
  gatePrice: number;
}

export const FENCE_PRESETS: Record<FencePresetId, FencePreset> = {
  barbed_5: {
    id: 'barbed_5',
    name: '5-strand barbed wire',
    rows: 5,
    postSpacingMeters: 3,
    wirePricePerMeter: 14,
    postPriceEach: 280,
    labourPricePerMeter: 35,
    gatePrice: 4500,
  },
  wild_boar_7: {
    id: 'wild_boar_7',
    name: '7-strand wild-boar wire',
    rows: 7,
    postSpacingMeters: 2.5,
    wirePricePerMeter: 15,
    postPriceEach: 320,
    labourPricePerMeter: 45,
    gatePrice: 5500,
  },
  chain_link: {
    id: 'chain_link',
    name: 'Chain-link mesh',
    rows: 1,
    postSpacingMeters: 2.5,
    wirePricePerMeter: 260,
    postPriceEach: 380,
    labourPricePerMeter: 75,
    gatePrice: 6500,
  },
  solar_electric: {
    id: 'solar_electric',
    name: 'Solar / electric fence',
    rows: 4,
    postSpacingMeters: 3.5,
    wirePricePerMeter: 18,
    postPriceEach: 260,
    labourPricePerMeter: 40,
    gatePrice: 4500,
  },
};

export const SLOPE_ALLOWANCES: Record<SlopePresetId, { label: string; fraction: number }> = {
  flat: { label: 'Flat (0%)', fraction: 0 },
  gentle: { label: 'Gentle (+3%)', fraction: 0.03 },
  steep: { label: 'Steep (+7%)', fraction: 0.07 },
};

export interface CostConfig {
  presetId: FencePresetId;
  rows: number;
  postSpacingMeters: number;
  wastagePercent: number;
  slopeId: SlopePresetId;
  wirePricePerMeter: number;
  postPriceEach: number;
  labourPricePerMeter: number;
  gatePrice: number;
  ratesEdited: boolean;
}

export interface EdgeBreakdown {
  edgeIndex: number;
  label: string;
  lengthMeters: number;
  hasGate: boolean;
  intermediatePosts: number;
}

export interface CostEstimate {
  perimeterMeters: number;
  effectiveGateWidthMeters: number;
  wireLengthMeters: number;
  cornerPosts: number;
  intermediatePosts: number;
  gatePosts: number;
  totalPosts: number;
  wireCost: number;
  postsCost: number;
  labourCost: number;
  gateCost: number;
  totalCost: number;
  edges: EdgeBreakdown[];
}

export function createDefaultCostConfig(presetId: FencePresetId = 'barbed_5'): CostConfig {
  const p = FENCE_PRESETS[presetId];
  return {
    presetId,
    rows: p.rows,
    postSpacingMeters: p.postSpacingMeters,
    wastagePercent: 5,
    slopeId: 'flat',
    wirePricePerMeter: p.wirePricePerMeter,
    postPriceEach: p.postPriceEach,
    labourPricePerMeter: p.labourPricePerMeter,
    gatePrice: p.gatePrice,
    ratesEdited: false,
  };
}

export function calculateCostEstimate(
  corners2D: readonly Point2D[],
  gate: GatePlacement | null,
  config: CostConfig,
): CostEstimate {
  const n = corners2D.length;
  const edges: EdgeBreakdown[] = [];
  let perimeterMeters = 0;
  let effectiveGateWidthMeters = 0;
  let intermediatePosts = 0;

  const safeSpacing = Math.max(0.5, config.postSpacingMeters);

  for (let i = 0; i < n; i += 1) {
    const a = corners2D[i];
    const b = corners2D[(i + 1) % n];
    const lengthMeters = Math.hypot(b.x - a.x, b.y - a.y);
    perimeterMeters += lengthMeters;

    const hasGate = gate !== null && gate.edgeIndex === i;
    const gateOnEdge = hasGate ? Math.min(gate.widthMeters, lengthMeters) : 0;
    if (hasGate) {
      effectiveGateWidthMeters = gateOnEdge;
    }

    const netEdgeLength = Math.max(0, lengthMeters - gateOnEdge);
    const edgeIntermediate = Math.max(0, Math.ceil(netEdgeLength / safeSpacing) - 1);
    intermediatePosts += edgeIntermediate;

    edges.push({
      edgeIndex: i,
      label: `Side ${i + 1}→${((i + 1) % n) + 1}`,
      lengthMeters,
      hasGate,
      intermediatePosts: edgeIntermediate,
    });
  }

  const slopeFraction = SLOPE_ALLOWANCES[config.slopeId].fraction;
  const wastageFraction = Math.max(0, config.wastagePercent) / 100;
  const netFenceMeters = Math.max(0, perimeterMeters - effectiveGateWidthMeters);

  const wireLengthMeters =
    netFenceMeters * Math.max(1, config.rows) * (1 + wastageFraction + slopeFraction);

  const cornerPosts = n;
  const gatePosts = gate && gate.edgeIndex < n ? 2 : 0;
  const totalPosts = cornerPosts + intermediatePosts + gatePosts;

  const wireCost = wireLengthMeters * Math.max(0, config.wirePricePerMeter);
  const postsCost = totalPosts * Math.max(0, config.postPriceEach);
  const labourCost = netFenceMeters * Math.max(0, config.labourPricePerMeter);
  const gateCost = gatePosts > 0 ? Math.max(0, config.gatePrice) : 0;
  const totalCost = wireCost + postsCost + labourCost + gateCost;

  return {
    perimeterMeters,
    effectiveGateWidthMeters,
    wireLengthMeters,
    cornerPosts,
    intermediatePosts,
    gatePosts,
    totalPosts,
    wireCost,
    postsCost,
    labourCost,
    gateCost,
    totalCost,
    edges,
  };
}
