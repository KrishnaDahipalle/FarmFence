import type { Point2D } from './types';

export interface OrientationCounter {
  count: number;
}

export function createOrientationCounter(): OrientationCounter {
  return { count: 0 };
}

/**
 * Computes the 2D cross product (b - a) x (c - a) and increments the shared counter.
 * > 0: c is to the left of a -> b (counter-clockwise)
 * < 0: c is to the right of a -> b (clockwise)
 * = 0: a, b, c are collinear
 */
export function orientation(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  counter: OrientationCounter,
): number {
  counter.count += 1;
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}
