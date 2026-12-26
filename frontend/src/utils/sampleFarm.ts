import type { LatLng } from '../types/fence';

export const DEFAULT_SAMPLE_CENTER: LatLng = { lat: 17.3066, lng: 78.1367 };

/**
 * Creates a ~2.4-acre 5-point irregular sample farm plot centered near `center`.
 */
export function createSampleFarmAround(center: LatLng): LatLng[] {
  const cosLat = Math.max(0.2, Math.cos((center.lat * Math.PI) / 180));
  const dLat = 0.00045; // ~50 m north/south from center
  const dLng = 0.00048 / cosLat; // ~50 m east/west from center

  return [
    {
      lat: Number((center.lat - dLat).toFixed(6)),
      lng: Number((center.lng - dLng).toFixed(6)),
    },
    {
      lat: Number((center.lat - dLat).toFixed(6)),
      lng: Number((center.lng + dLng).toFixed(6)),
    },
    {
      lat: Number((center.lat + dLat * 0.95).toFixed(6)),
      lng: Number((center.lng + dLng * 1.1).toFixed(6)),
    },
    {
      lat: Number((center.lat + dLat * 1.05).toFixed(6)),
      lng: Number((center.lng - dLng * 0.9).toFixed(6)),
    },
    {
      lat: Number(center.lat.toFixed(6)),
      lng: Number(center.lng.toFixed(6)),
    },
  ];
}
