import { describe, expect, it } from 'vitest';
import {
  calculateCostEstimate,
  createDefaultCostConfig,
} from '../frontend/src/utils/costCalculator';

describe('Stage 2 cost & per-edge post calculations', () => {
  it('matches hand calculation for a 100m x 100m square without gate', () => {
    const corners = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ];
    const config = {
      ...createDefaultCostConfig('barbed_5'),
      rows: 5,
      postSpacingMeters: 10,
      wastagePercent: 5,
      slopeId: 'flat' as const,
      wirePricePerMeter: 10,
      postPriceEach: 200,
      labourPricePerMeter: 20,
      gatePrice: 4000,
    };

    const est = calculateCostEstimate(corners, null, config);

    // Perimeter = 400m, wire = 400 * 5 * 1.05 = 2100m
    expect(est.perimeterMeters).toBeCloseTo(400, 6);
    expect(est.wireLengthMeters).toBeCloseTo(2100, 6);

    // Each 100m edge at 10m spacing has ceil(100/10) - 1 = 9 intermediate posts -> 36 + 4 corners = 40
    expect(est.cornerPosts).toBe(4);
    expect(est.intermediatePosts).toBe(36);
    expect(est.gatePosts).toBe(0);
    expect(est.totalPosts).toBe(40);

    // Costs: wire=21000, posts=8000, labour=8000, gate=0 => total=37000
    expect(est.wireCost).toBeCloseTo(21000, 6);
    expect(est.postsCost).toBeCloseTo(8000, 6);
    expect(est.labourCost).toBeCloseTo(8000, 6);
    expect(est.gateCost).toBe(0);
    expect(est.totalCost).toBeCloseTo(37000, 6);
  });

  it('deducts gate width, adds 2 gate posts, and applies slope allowance', () => {
    const corners = [
      { x: 0, y: 0 },
      { x: 40, y: 0 },
      { x: 40, y: 30 },
      { x: 0, y: 30 },
    ];
    const config = {
      ...createDefaultCostConfig('barbed_5'),
      rows: 4,
      postSpacingMeters: 5,
      wastagePercent: 5,
      slopeId: 'gentle' as const, // +3%
      wirePricePerMeter: 10,
      postPriceEach: 100,
      labourPricePerMeter: 10,
      gatePrice: 3000,
    };

    const est = calculateCostEstimate(corners, { edgeIndex: 0, widthMeters: 4 }, config);

    // Perimeter = 140m, gate = 4m => net = 136m
    // Wire = 136 * 4 * (1 + 0.05 + 0.03) = 544 * 1.08 = 587.52m
    expect(est.wireLengthMeters).toBeCloseTo(587.52, 6);
    expect(est.gatePosts).toBe(2);
    expect(est.gateCost).toBe(3000);
    // Edge 0: (40 - 4) = 36m -> ceil(36/5) - 1 = 7 intermediate
    expect(est.edges[0].intermediatePosts).toBe(7);
    expect(est.edges[0].hasGate).toBe(true);
  });
});
