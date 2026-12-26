import type { Point2D } from './types';

export function dedupePoints(points: readonly Point2D[]): Point2D[] {
  const seen = new Map<string, Point2D>();
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const x = p.x === 0 ? 0 : p.x;
    const y = p.y === 0 ? 0 : p.y;
    const key = `${x},${y}`;
    if (!seen.has(key)) {
      seen.set(key, p.id !== undefined ? { x, y, id: p.id } : { x, y });
    }
  }
  return Array.from(seen.values());
}
