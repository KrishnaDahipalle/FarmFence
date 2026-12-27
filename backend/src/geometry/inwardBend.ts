import { calculateShoelaceArea } from './projection';
import type { Point2D } from './types';

export interface InwardBendAnalysis {
  applicable: boolean;
  hasInwardBend: boolean;
  walkedAreaSqMeters: number;
  extraAreaSqMeters: number;
}

function cross(a: Point2D, b: Point2D, c: Point2D): number {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a: Point2D, b: Point2D, p: Point2D): boolean {
  return (
    Math.min(a.x, b.x) - 1e-9 <= p.x &&
    p.x <= Math.max(a.x, b.x) + 1e-9 &&
    Math.min(a.y, b.y) - 1e-9 <= p.y &&
    p.y <= Math.max(a.y, b.y) + 1e-9
  );
}

function segmentsIntersect(a: Point2D, b: Point2D, c: Point2D, d: Point2D): boolean {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);

  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }

  if (d1 === 0 && onSegment(c, d, a)) return true;
  if (d2 === 0 && onSegment(c, d, b)) return true;
  if (d3 === 0 && onSegment(a, b, c)) return true;
  if (d4 === 0 && onSegment(a, b, d)) return true;
  return false;
}

/**
 * Checks that the closed walked path does not self-intersect.
 */
export function isSimpleClosedPath(points: readonly Point2D[]): boolean {
  const n = points.length;
  if (n < 3) return false;

  for (let i = 0; i < n; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % n];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 1e-9) {
      return false;
    }

    for (let j = i + 2; j < n; j += 1) {
      // Skip adjacent closing edge (0, n-1)
      if (i === 0 && j === n - 1) continue;
      const c = points[j];
      const d = points[(j + 1) % n];
      if (segmentsIntersect(a, b, c, d)) {
        return false;
      }
    }
  }

  return true;
}

export function analyzeInwardBend(
  walkedPoints2D: readonly Point2D[],
  hullAreaSqMeters: number,
  walkingOrder: boolean,
): InwardBendAnalysis {
  if (!walkingOrder || !isSimpleClosedPath(walkedPoints2D)) {
    return {
      applicable: false,
      hasInwardBend: false,
      walkedAreaSqMeters: 0,
      extraAreaSqMeters: 0,
    };
  }

  const walkedAreaSqMeters = calculateShoelaceArea(walkedPoints2D);
  const extraAreaSqMeters = Math.max(0, hullAreaSqMeters - walkedAreaSqMeters);
  const hasInwardBend = extraAreaSqMeters > 1;

  return {
    applicable: true,
    hasInwardBend,
    walkedAreaSqMeters,
    extraAreaSqMeters,
  };
}
