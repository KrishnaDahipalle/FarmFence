import { dedupePoints } from './dedupe';
import { createOrientationCounter, orientation } from './orientation';
import { latLngToLocalMeters, localMetersToLatLng } from './projection';
import type { LatLng, Point2D } from './types';

export interface AnimationStep2D {
  phase: 'lower' | 'upper' | 'done';
  stack: Point2D[];
  candidate?: Point2D;
  note: string;
}

export interface AnimationStepLatLng {
  phase: 'lower' | 'upper' | 'done';
  stack: LatLng[];
  candidate?: LatLng;
  note: string;
}

export const MAX_ANIMATION_POINTS = 200;

export function traceMonotoneChain2D(points: readonly Point2D[]): AnimationStep2D[] {
  const pts = dedupePoints(points);
  if (pts.length < 3 || pts.length > MAX_ANIMATION_POINTS) {
    return [];
  }

  const counter = createOrientationCounter();
  const sorted = pts.slice().sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
  const steps: AnimationStep2D[] = [];

  const lower: Point2D[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const p = sorted[i];
    while (
      lower.length >= 2 &&
      orientation(lower[lower.length - 2], lower[lower.length - 1], p, counter) <= 0
    ) {
      lower.pop();
      steps.push({
        phase: 'lower',
        stack: lower.slice(),
        candidate: p,
        note: 'Lower chain: dropped inward/edge point',
      });
    }
    lower.push(p);
    steps.push({
      phase: 'lower',
      stack: lower.slice(),
      candidate: p,
      note: 'Lower chain: extended boundary',
    });
  }

  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const p = sorted[i];
    while (
      upper.length >= 2 &&
      orientation(upper[upper.length - 2], upper[upper.length - 1], p, counter) <= 0
    ) {
      upper.pop();
      steps.push({
        phase: 'upper',
        stack: lower.slice(0, -1).concat(upper),
        candidate: p,
        note: 'Upper chain: dropped inward/edge point',
      });
    }
    upper.push(p);
    steps.push({
      phase: 'upper',
      stack: lower.slice(0, -1).concat(upper),
      candidate: p,
      note: 'Upper chain: extended boundary',
    });
  }

  lower.pop();
  upper.pop();
  const finalHull = lower.concat(upper);
  if (finalHull.length < 3) {
    return [];
  }

  steps.push({
    phase: 'done',
    stack: [...finalHull, finalHull[0]],
    note: `Boundary closed (${finalHull.length} corners)`,
  });

  return steps;
}

export function traceMonotoneChainLatLng(points: readonly LatLng[]): AnimationStepLatLng[] {
  if (points.length < 3 || points.length > MAX_ANIMATION_POINTS) {
    return [];
  }
  const { points2D, origin } = latLngToLocalMeters(points);
  const steps2D = traceMonotoneChain2D(points2D);
  return steps2D.map((s) => ({
    phase: s.phase,
    stack: localMetersToLatLng(s.stack, origin),
    ...(s.candidate ? { candidate: localMetersToLatLng([s.candidate], origin)[0] } : {}),
    note: s.note,
  }));
}
