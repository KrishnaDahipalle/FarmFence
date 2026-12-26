import { dedupePoints } from './dedupe';
import { monotoneChain } from './monotoneChain';
import {
  calculatePerimeter,
  calculateShoelaceArea,
  latLngToLocalMeters,
  localMetersToLatLng,
} from './projection';
import type { FenceResult, LatLng, Point2D } from './types';

export function computeFence2D(points: readonly Point2D[]): FenceResult {
  const distinct = dedupePoints(points);

  if (distinct.length < 3) {
    return {
      status: 'too_few_points',
      message: 'Mark at least 3 distinct corners to draw a fence.',
      distinctCount: distinct.length,
      corners2D: [],
      cornersLatLng: [],
      perimeterMeters: 0,
      areaSqMeters: 0,
      monotoneCalls: 0,
    };
  }

  const monotone = monotoneChain(distinct);

  if (monotone.corners.length < 3) {
    return {
      status: 'collinear',
      message:
        'All marked points lie on a single straight line. Add a point off the line to enclose an area.',
      distinctCount: distinct.length,
      corners2D: [],
      cornersLatLng: [],
      perimeterMeters: 0,
      areaSqMeters: 0,
      monotoneCalls: monotone.orientationCalls,
    };
  }

  return {
    status: 'ok',
    distinctCount: distinct.length,
    corners2D: monotone.corners,
    cornersLatLng: [],
    perimeterMeters: calculatePerimeter(monotone.corners),
    areaSqMeters: calculateShoelaceArea(monotone.corners),
    monotoneCalls: monotone.orientationCalls,
  };
}

export function computeFenceFromLatLng(points: readonly LatLng[]): FenceResult {
  const { points2D, origin } = latLngToLocalMeters(points);
  const result = computeFence2D(points2D);
  if (result.status !== 'ok') {
    return result;
  }

  return {
    ...result,
    cornersLatLng: localMetersToLatLng(result.corners2D, origin),
  };
}
