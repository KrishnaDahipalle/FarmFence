import { dedupePoints } from './dedupe';
import { createOrientationCounter, orientation } from './orientation';
import type { HullResult, Point2D } from './types';

/**
 * Hand-written Andrew's monotone chain, O(n log n).
 * Sorts by x then y, builds lower and upper hulls anticlockwise,
 * and excludes collinear points along edges.
 */
export function monotoneChain(points: readonly Point2D[]): HullResult {
  const pts = dedupePoints(points);
  const n = pts.length;
  const counter = createOrientationCounter();

  if (n < 3) {
    return { corners: [], orientationCalls: 0 };
  }

  const sorted = pts.slice().sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));

  const lower: Point2D[] = [];
  for (let i = 0; i < n; i += 1) {
    const p = sorted[i];
    while (
      lower.length >= 2 &&
      orientation(lower[lower.length - 2], lower[lower.length - 1], p, counter) <= 0
    ) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const p = sorted[i];
    while (
      upper.length >= 2 &&
      orientation(upper[upper.length - 2], upper[upper.length - 1], p, counter) <= 0
    ) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  const corners = lower.concat(upper);

  if (corners.length < 3) {
    return { corners: [], orientationCalls: counter.count };
  }

  return { corners, orientationCalls: counter.count };
}
