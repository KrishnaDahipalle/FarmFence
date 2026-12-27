import type { Point2D } from './types';

export type PointRoleKind = 'corner' | 'on_edge' | 'inside';

export interface PointRole {
  kind: PointRoleKind;
  reason: string;
}

function distToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-12) {
    return Math.hypot(p.x - a.x, p.y - a.y);
  }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

export function classifyPointRole(point: Point2D, corners2D: readonly Point2D[]): PointRole {
  const n = corners2D.length;
  for (let i = 0; i < n; i += 1) {
    if (Math.hypot(point.x - corners2D[i].x, point.y - corners2D[i].y) < 1e-4) {
      return {
        kind: 'corner',
        reason: `Corner ${i + 1} of the outer fence.`,
      };
    }
  }

  for (let i = 0; i < n; i += 1) {
    const a = corners2D[i];
    const b = corners2D[(i + 1) % n];
    if (distToSegment(point, a, b) < 1e-2) {
      return {
        kind: 'on_edge',
        reason: `Lies on Side ${i + 1}→${((i + 1) % n) + 1}; left out because the straight wire already passes here.`,
      };
    }
  }

  return {
    kind: 'inside',
    reason: 'Inside the fence; enclosed by the outer corners.',
  };
}

export function classifyAllPoints2D(
  points2D: readonly Point2D[],
  corners2D: readonly Point2D[],
): PointRole[] {
  return points2D.map((p) => classifyPointRole(p, corners2D));
}
