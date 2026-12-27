import type { FenceResult, LatLng } from '../types/fence';
import { parseCoordinateText } from '../utils/pointParser';

export interface SearchLocationResult {
  name: string;
  lat: number;
  lng: number;
  isCoordinate?: boolean;
}

export async function calculateFence(
  points: readonly LatLng[],
  walkingOrder = false,
  signal?: AbortSignal,
): Promise<FenceResult> {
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
