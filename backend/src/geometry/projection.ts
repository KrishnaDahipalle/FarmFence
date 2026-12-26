import type { LatLng, Point2D } from './types';

const EARTH_RADIUS_METERS = 6371000;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function latLngToLocalMeters(points: readonly LatLng[]): {
  points2D: Point2D[];
  origin: LatLng;
} {
  if (points.length === 0) {
    return { points2D: [], origin: { lat: 0, lng: 0 } };
  }

  let sumLat = 0;
  let sumLng = 0;
  for (let i = 0; i < points.length; i += 1) {
    sumLat += points[i].lat;
    sumLng += points[i].lng;
  }

  const origin: LatLng = {
    lat: sumLat / points.length,
    lng: sumLng / points.length,
  };
  const cosLat0 = Math.cos(origin.lat * DEG_TO_RAD);

  const points2D: Point2D[] = points.map((p) => ({
    x: (p.lng - origin.lng) * DEG_TO_RAD * EARTH_RADIUS_METERS * cosLat0,
    y: (p.lat - origin.lat) * DEG_TO_RAD * EARTH_RADIUS_METERS,
    ...(p.id !== undefined ? { id: p.id } : {}),
  }));

  return { points2D, origin };
}

export function localMetersToLatLng(
  points: readonly Point2D[],
  origin: LatLng,
): LatLng[] {
  const cosLat0 = Math.cos(origin.lat * DEG_TO_RAD);
  const safeCos = Math.abs(cosLat0) < 1e-9 ? 1e-9 : cosLat0;

  return points.map((p) => ({
    lat: origin.lat + (p.y / EARTH_RADIUS_METERS) * RAD_TO_DEG,
    lng: origin.lng + (p.x / (EARTH_RADIUS_METERS * safeCos)) * RAD_TO_DEG,
    ...(p.id !== undefined ? { id: p.id } : {}),
  }));
}

export function calculatePerimeter(corners: readonly Point2D[]): number {
  if (corners.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < corners.length; i += 1) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return total;
}

export function calculateShoelaceArea(corners: readonly Point2D[]): number {
  if (corners.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < corners.length; i += 1) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}
