import { computeFenceFromLatLng } from '../../../backend/src/geometry/fence';
import { analyzeInwardBend } from '../../../backend/src/geometry/inwardBend';
import { traceMonotoneChainLatLng } from '../../../backend/src/geometry/monotoneChainSteps';
import { classifyAllPoints2D } from '../../../backend/src/geometry/pointRole';
import { latLngToLocalMeters } from '../../../backend/src/geometry/projection';
import type { FenceResult, LatLng } from '../types/fence';
import { parseCoordinateText } from '../utils/pointParser';

export interface SearchLocationResult {
  name: string;
  lat: number;
  lng: number;
  isCoordinate?: boolean;
}

function computeFenceLocally(points: readonly LatLng[], walkingOrder: boolean): FenceResult {
  const result = computeFenceFromLatLng(points);
  if (result.status !== 'ok') {
    return result;
  }
  const points2D = latLngToLocalMeters(points).points2D;
  return {
    ...result,
    animationSteps: traceMonotoneChainLatLng(points),
    inwardBend: analyzeInwardBend(points2D, result.areaSqMeters, walkingOrder),
    pointRoles: classifyAllPoints2D(points2D, result.corners2D),
  };
}

export async function calculateFence(
  points: readonly LatLng[],
  walkingOrder = false,
  signal?: AbortSignal,
): Promise<FenceResult> {
  if (!navigator.onLine) {
    return computeFenceLocally(points, walkingOrder);
  }

  try {
    const response = await fetch('/api/fence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points, walkingOrder }),
      signal,
    });

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error ?? `Backend request failed (${response.status})`);
    }

    return (await response.json()) as FenceResult;
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw err;
    }
    return computeFenceLocally(points, walkingOrder);
  }
}

export async function searchLocation(
  query: string,
  signal?: AbortSignal,
): Promise<SearchLocationResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // If the input looks like a coordinate pair or Google Maps link, resolve locally.
  const parsed = parseCoordinateText(trimmed);
  if (parsed.errors.length === 0 && parsed.points.length === 1) {
    const pt = parsed.points[0];
    return [
      {
        name: `Coordinates: ${pt.lat.toFixed(6)}, ${pt.lng.toFixed(6)}`,
        lat: pt.lat,
        lng: pt.lng,
        isCoordinate: true,
      },
    ];
  }

  const response = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`, {
    signal,
  });

  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error ?? `Place search failed (${response.status})`);
  }

  const data = (await response.json()) as { results: SearchLocationResult[] };
  return data.results;
}
