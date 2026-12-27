import type { IncomingMessage, ServerResponse } from 'node:http';
import { computeFenceFromLatLng } from '../geometry/fence';
import { analyzeInwardBend } from '../geometry/inwardBend';
import { traceMonotoneChainLatLng } from '../geometry/monotoneChainSteps';
import { classifyAllPoints2D } from '../geometry/pointRole';
import { latLngToLocalMeters } from '../geometry/projection';
import type { LatLng } from '../geometry/types';

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function isValidLatLngArray(value: unknown): value is LatLng[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as LatLng).lat === 'number' &&
      typeof (item as LatLng).lng === 'number' &&
      Number.isFinite((item as LatLng).lat) &&
      Number.isFinite((item as LatLng).lng),
  );
}

export async function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const method = req.method ?? 'GET';
  const rawUrl = req.url ?? '/';
  const parsedUrl = new URL(rawUrl, 'http://localhost');
  const pathname = parsedUrl.pathname;

  if (method === 'OPTIONS') {
    sendJson(res, 204, null);
    return;
  }

  if (method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { ok: true, service: 'farmfence-backend' });
    return;
  }

  if (method === 'GET' && pathname === '/api/geocode') {
    const q = parsedUrl.searchParams.get('q')?.trim() ?? '';
    if (q.length < 2) {
      sendJson(res, 400, { error: 'Enter at least 2 characters to search a place.' });
      return;
    }

    try {
      const upstream = new URL('https://nominatim.openstreetmap.org/search');
      upstream.searchParams.set('format', 'jsonv2');
      upstream.searchParams.set('limit', '5');
      upstream.searchParams.set('q', q);

      const response = await fetch(upstream.toString(), {
        headers: {
          'User-Agent': 'FarmFence/0.1 (farm boundary planner)',
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        sendJson(res, 502, { error: `Geocoding service returned ${response.status}.` });
        return;
      }

      const data = (await response.json()) as Array<{
        display_name: string;
        lat: string;
        lon: string;
      }>;

      const results = data
        .map((item) => ({
          name: item.display_name,
          lat: Number(item.lat),
          lng: Number(item.lon),
        }))
        .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng));

      sendJson(res, 200, { results });
    } catch {
      sendJson(res, 502, { error: 'Could not reach place search service. Check your connection.' });
    }
    return;
  }

  if (method === 'POST' && pathname === '/api/fence') {
    try {
      const body = (await readJsonBody(req)) as { points?: unknown; walkingOrder?: unknown };
      if (!isValidLatLngArray(body.points)) {
        sendJson(res, 400, { error: 'Invalid request: "points" must be an array of { lat, lng }.' });
        return;
      }
      const walkingOrder = body.walkingOrder === true;
      const result = computeFenceFromLatLng(body.points);
      const animationSteps =
        result.status === 'ok' ? traceMonotoneChainLatLng(body.points) : [];
      const points2D = result.status === 'ok' ? latLngToLocalMeters(body.points).points2D : [];
      const inwardBend =
        result.status === 'ok'
          ? analyzeInwardBend(points2D, result.areaSqMeters, walkingOrder)
          : undefined;
      const pointRoles =
        result.status === 'ok' ? classifyAllPoints2D(points2D, result.corners2D) : [];
      sendJson(res, 200, { ...result, animationSteps, inwardBend, pointRoles });
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}
