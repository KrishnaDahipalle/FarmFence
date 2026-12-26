import type { GatePlacement, LatLng } from '../types/fence';
import type { CostConfig } from './costCalculator';
import type { AreaUnit, LengthUnit } from './units';

export interface SavedFarm {
  id: string;
  name: string;
  savedAt: string;
  points: LatLng[];
  gate: GatePlacement | null;
  costConfig: CostConfig;
  lengthUnit: LengthUnit;
  areaUnit: AreaUnit;
}

const STORAGE_KEY = 'farmfence_saved_farms_v1';

export function loadSavedFarms(): SavedFarm[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedFarm[]) : [];
  } catch {
    return [];
  }
}

export function saveFarmList(farms: SavedFarm[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(farms));
}
