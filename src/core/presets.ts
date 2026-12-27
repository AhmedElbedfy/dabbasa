import type { Settings } from './types';

/** One-tap starting points. Each sets only what the job needs; everything stays editable under "More options". */
export type PresetKey = 'document' | 'scan' | 'card' | 'photos';
type PresetFields = Pick<Settings, 'pageSize' | 'orientation' | 'perPage' | 'marginMm' | 'fit' | 'clean'>;

export const PRESETS: Record<PresetKey, PresetFields> = {
  document: { pageSize: 'A4', orientation: 'auto', perPage: 1, marginMm: 10, fit: 'contain', clean: false },
  scan: { pageSize: 'A4', orientation: 'auto', perPage: 1, marginMm: 5, fit: 'contain', clean: true },
  card: { pageSize: 'A4', orientation: 'auto', perPage: 2, marginMm: 20, fit: 'contain', clean: false },
  photos: { pageSize: 'fit', orientation: 'auto', perPage: 1, marginMm: 0, fit: 'contain', clean: false },
};

/** The preset the settings match right now, or null once the person has changed something. */
export function presetOf(s: Settings): PresetKey | null {
  const keys = Object.keys(PRESETS) as PresetKey[];
  return keys.find((k) => (Object.keys(PRESETS[k]) as (keyof PresetFields)[]).every((f) => PRESETS[k][f] === s[f])) ?? null;
}
