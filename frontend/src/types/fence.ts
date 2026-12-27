export interface Point2D {
  x: number;
  y: number;
  id?: string;
}

export interface LatLng {
  lat: number;
  lng: number;
  id?: string;
  note?: string;
}

export type FenceStatus = 'ok' | 'too_few_points' | 'collinear';

export interface AnimationStep {
  phase: 'lower' | 'upper' | 'done';
  stack: LatLng[];
  candidate?: LatLng;
  note: string;
}

export interface InwardBendInfo {
  applicable: boolean;
  hasInwardBend: boolean;
  walkedAreaSqMeters: number;
  extraAreaSqMeters: number;
}

export interface PointRole {
  kind: 'corner' | 'on_edge' | 'inside';
  reason: string;
}

export interface FenceResult {
  status: FenceStatus;
  message?: string;
  distinctCount: number;
  corners2D: Point2D[];
  cornersLatLng: LatLng[];
  perimeterMeters: number;
  areaSqMeters: number;
  monotoneCalls: number;
  animationSteps?: AnimationStep[];
  inwardBend?: InwardBendInfo;
  pointRoles?: PointRole[];
}

export interface GatePlacement {
  edgeIndex: number;
  widthMeters: number;
}
