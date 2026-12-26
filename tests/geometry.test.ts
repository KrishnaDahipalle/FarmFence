import { describe, expect, it } from 'vitest';
import { computeFence2D, computeFenceFromLatLng } from '../backend/src/geometry/fence';
import { monotoneChain } from '../backend/src/geometry/monotoneChain';
import type { Point2D } from '../backend/src/geometry/types';

function toCoords(pts: readonly Point2D[]): Array<[number, number]> {
  return pts.map((p) => [p.x, p.y]);
}

describe('Monotone chain geometry checks', () => {
  it('Case 1: square with interior point', () => {
    const input: Point2D[] = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
      { x: 2, y: 2 },
    ];
    const result = computeFence2D(input);
    expect(result.status).toBe('ok');
    expect(toCoords(result.corners2D)).toEqual([
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
    ]);
    expect(result.perimeterMeters).toBeCloseTo(16, 9);
    expect(result.areaSqMeters).toBeCloseTo(16, 9);
  });

  it('Case 2: triangle with collinear edge point and interior point', () => {
    const input: Point2D[] = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 2, y: 1 },
    ];
    const result = computeFence2D(input);
    expect(result.status).toBe('ok');
    expect(toCoords(result.corners2D)).toEqual([
      [0, 0],
      [4, 0],
      [4, 3],
    ]);
    expect(result.perimeterMeters).toBeCloseTo(12, 9);
    expect(result.areaSqMeters).toBeCloseTo(6, 9);
  });

  it('Case 3: shifted square with interior and collinear points', () => {
    const input: Point2D[] = [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 3, y: 3 },
      { x: 5, y: 5 },
      { x: 1, y: 5 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
    ];
    const result = computeFence2D(input);
    expect(result.status).toBe('ok');
    expect(toCoords(result.corners2D)).toEqual([
      [1, 1],
      [5, 1],
      [5, 5],
      [1, 5],
    ]);
    expect(result.perimeterMeters).toBeCloseTo(16, 9);
    expect(result.areaSqMeters).toBeCloseTo(16, 9);
  });

  it('handles duplicate points before hull calculation', () => {
    const input: Point2D[] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 0 },
      { x: 0, y: 3 },
    ];
    const result = computeFence2D(input);
    expect(result.status).toBe('ok');
    expect(result.distinctCount).toBe(3);
    expect(toCoords(result.corners2D)).toEqual([
      [0, 0],
      [4, 0],
      [0, 3],
    ]);
    expect(result.perimeterMeters).toBeCloseTo(12, 9);
    expect(result.areaSqMeters).toBeCloseTo(6, 9);
  });

  it('returns clear message for 1 point', () => {
    const result = computeFence2D([{ x: 1, y: 2 }]);
    expect(result.status).toBe('too_few_points');
    expect(result.areaSqMeters).toBe(0);
    expect(result.corners2D).toEqual([]);
  });

  it('returns clear message for 2 points (and duplicates of 2 points)', () => {
    const result = computeFence2D([
      { x: 1, y: 2 },
      { x: 5, y: 6 },
      { x: 1, y: 2 },
    ]);
    expect(result.status).toBe('too_few_points');
    expect(result.distinctCount).toBe(2);
    expect(result.areaSqMeters).toBe(0);
  });

  it('returns clear message for all-collinear points', () => {
    const input: Point2D[] = [
      { x: 0, y: 0 },
      { x: 2, y: 2 },
      { x: 4, y: 4 },
      { x: 6, y: 6 },
    ];
    const m = monotoneChain(input);
    expect(m.corners).toEqual([]);

    const result = computeFence2D(input);
    expect(result.status).toBe('collinear');
    expect(result.areaSqMeters).toBe(0);
    expect(result.corners2D).toEqual([]);
  });

  it('counts orientation calls in Monotone chain', () => {
    const input: Point2D[] = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
      { x: 2, y: 2 },
    ];
    const result = computeFence2D(input);
    expect(result.monotoneCalls).toBeGreaterThan(0);
  });

  it('projects lat/lng to local meters and computes positive area', () => {
    const result = computeFenceFromLatLng([
      { lat: 17.385, lng: 78.486 },
      { lat: 17.385, lng: 78.487 },
      { lat: 17.386, lng: 78.487 },
      { lat: 17.386, lng: 78.486 },
    ]);
    expect(result.status).toBe('ok');
    expect(result.cornersLatLng.length).toBe(4);
    expect(result.areaSqMeters).toBeGreaterThan(10000);
    expect(result.perimeterMeters).toBeGreaterThan(400);
  });
});
