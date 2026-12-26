import type { LatLng } from '../types/fence';

export interface ParseResult {
  points: LatLng[];
  errors: string[];
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Parses typed or pasted coordinates (one per line or semicolon-separated),
 * supporting "lat, lng", "lat lng", or Google Maps URLs containing @lat,lng or q=lat,lng.
 */
export function parseCoordinateText(raw: string): ParseResult {
  const lines = raw
    .split(/[\r\n;]+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const points: LatLng[] = [];
  const errors: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    const urlMatch = line.match(/(?:@|q=)(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    if (urlMatch) {
      const lat = Number(urlMatch[1]);
      const lng = Number(urlMatch[2]);
      if (isValidLatLng(lat, lng)) {
        points.push({ lat, lng });
      } else {
        errors.push(`Line ${i + 1}: coordinates out of range (${lat}, ${lng}).`);
      }
      continue;
    }

    const parts = line
      .replace(/[()]/g, '')
      .split(/[\s,]+/)
      .filter(Boolean);

    if (parts.length < 2) {
      errors.push(`Line ${i + 1}: expected "lat, lng", got "${line}".`);
      continue;
    }

    const lat = Number(parts[0]);
    const lng = Number(parts[1]);
    if (!isValidLatLng(lat, lng)) {
      errors.push(`Line ${i + 1}: invalid latitude/longitude "${line}".`);
      continue;
    }

    points.push({ lat, lng });
  }

  return { points, errors };
}

/**
 * Parses CSV text with optional header row (lat/latitude, lng/lon/longitude).
 */
export function parseCsvCoordinates(csvText: string): ParseResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { points: [], errors: ['CSV file is empty.'] };
  }

  const points: LatLng[] = [];
  const errors: string[] = [];

  let latIdx = 0;
  let lngIdx = 1;
  let startRow = 0;

  const firstCols = lines[0].split(',').map((c) => c.trim().toLowerCase());
  const hasHeader = firstCols.some((c) => /[a-z]/.test(c));

  if (hasHeader) {
    startRow = 1;
    const foundLat = firstCols.findIndex((c) => c === 'lat' || c === 'latitude');
    const foundLng = firstCols.findIndex(
      (c) => c === 'lng' || c === 'lon' || c === 'long' || c === 'longitude',
    );
    if (foundLat !== -1 && foundLng !== -1) {
      latIdx = foundLat;
      lngIdx = foundLng;
    }
  }

  for (let i = startRow; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length <= Math.max(latIdx, lngIdx)) {
      errors.push(`Row ${i + 1}: not enough columns.`);
      continue;
    }
    const lat = Number(cols[latIdx]);
    const lng = Number(cols[lngIdx]);
    if (!isValidLatLng(lat, lng)) {
      errors.push(`Row ${i + 1}: invalid coordinates (${cols[latIdx]}, ${cols[lngIdx]}).`);
      continue;
    }
    points.push({ lat, lng });
  }

  return { points, errors };
}
