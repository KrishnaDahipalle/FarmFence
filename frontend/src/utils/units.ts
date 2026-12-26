export type LengthUnit = 'm' | 'ft';
export type AreaUnit = 'ac_g' | 'ha' | 'sqm';

export const SQ_METERS_PER_ACRE = 4046.86;
export const METERS_TO_FEET = 3.28084;

export function formatLength(meters: number, unit: LengthUnit): string {
  if (unit === 'ft') {
    return `${(meters * METERS_TO_FEET).toFixed(1)} ft`;
  }
  return `${meters.toFixed(1)} m`;
}

export function formatArea(sqMeters: number, unit: AreaUnit): string {
  if (unit === 'ha') {
    return `${(sqMeters / 10000).toFixed(2)} ha`;
  }
  if (unit === 'sqm') {
    return `${Math.round(sqMeters).toLocaleString()} m²`;
  }
  const acres = sqMeters / SQ_METERS_PER_ACRE;
  const wholeAcres = Math.floor(acres);
  const guntas = (acres - wholeAcres) * 40;
  return `${wholeAcres} ac ${guntas.toFixed(1)} g`;
}
