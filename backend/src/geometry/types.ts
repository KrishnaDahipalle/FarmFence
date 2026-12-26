export interface Point2D {
  x: number;
  y: number;
  id?: string;
}

export interface LatLng {
  lat: number;
  lng: number;
  id?: string;
}

export interface HullResult {
  corners: Point2D[];
  orientationCalls: number;
}

export type FenceStatus = 'ok' | 'too_few_points' | 'collinear';

export interface FenceResult {
  status: FenceStatus;
  message?: string;
  distinctCount: number;
  corners2D: Point2D[];
  cornersLatLng: LatLng[];
  perimeterMeters: number;
  areaSqMeters: number;
  monotoneCalls: number;
}
