import type { LatLng } from '../types/fence';

export function parseGeoJsonPoints(text: string): LatLng[] {
  const data = JSON.parse(text) as {
    type?: string;
    features?: Array<{ geometry?: { type?: string; coordinates?: unknown } }>;
    geometry?: { type?: string; coordinates?: unknown };
    coordinates?: unknown;
  };

  const points: LatLng[] = [];

  const pushCoord = (coord: unknown) => {
    if (
      Array.isArray(coord) &&
      coord.length >= 2 &&
      typeof coord[0] === 'number' &&
      typeof coord[1] === 'number'
    ) {
      points.push({ lng: coord[0], lat: coord[1] });
    }
  };

  const handleGeometry = (geom: { type?: string; coordinates?: unknown } | undefined) => {
    if (!geom || !geom.coordinates) return;
    if (geom.type === 'Point') {
      pushCoord(geom.coordinates);
    } else if (geom.type === 'MultiPoint' || geom.type === 'LineString') {
      if (Array.isArray(geom.coordinates)) {
        geom.coordinates.forEach(pushCoord);
      }
    } else if (geom.type === 'Polygon') {
      if (Array.isArray(geom.coordinates) && Array.isArray(geom.coordinates[0])) {
        (geom.coordinates[0] as unknown[]).forEach(pushCoord);
      }
    }
  };

  if (data.type === 'FeatureCollection' && Array.isArray(data.features)) {
    data.features.forEach((f) => handleGeometry(f.geometry));
  } else if (data.type === 'Feature') {
    handleGeometry(data.geometry);
  } else {
    handleGeometry(data);
  }

  return points;
}

export function parseKmlPoints(text: string): LatLng[] {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const coordNodes = Array.from(doc.getElementsByTagName('coordinates'));
  const points: LatLng[] = [];

  for (const node of coordNodes) {
    const raw = node.textContent?.trim() ?? '';
    const tuples = raw.split(/\s+/).filter(Boolean);
    for (const tuple of tuples) {
      const [lngStr, latStr] = tuple.split(',');
      const lng = Number(lngStr);
      const lat = Number(latStr);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        points.push({ lat, lng });
      }
    }
  }

  return points;
}

export function buildGeoJson(points: readonly LatLng[], corners: readonly LatLng[]): string {
  const features: unknown[] = points.map((p, idx) => ({
    type: 'Feature',
    properties: { name: `Point ${idx + 1}` },
    geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
  }));

  if (corners.length >= 3) {
    const ring = [...corners, corners[0]].map((c) => [c.lng, c.lat]);
    features.push({
      type: 'Feature',
      properties: { name: 'FarmFence Boundary' },
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
  }

  return JSON.stringify({ type: 'FeatureCollection', features }, null, 2);
}

export function buildKml(points: readonly LatLng[], corners: readonly LatLng[]): string {
  const placemarks = points
    .map(
      (p, idx) =>
        `    <Placemark><name>Point ${idx + 1}</name><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`,
    )
    .join('\n');

  const polygon =
    corners.length >= 3
      ? `    <Placemark><name>FarmFence Boundary</name><Polygon><outerBoundaryIs><LinearRing><coordinates>${[
          ...corners,
          corners[0],
        ]
          .map((c) => `${c.lng},${c.lat},0`)
          .join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>FarmFence Export</name>
${placemarks}
${polygon}
  </Document>
</kml>
`;
}
