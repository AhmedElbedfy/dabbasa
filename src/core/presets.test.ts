import { describe, expect, it } from 'vitest';
import { PRESETS, presetOf, type PresetKey } from './presets';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';

describe('presets', () => {
  it('starts on Document', () => expect(presetOf(DEFAULT_SETTINGS)).toBe('document'));
  it('recognises each preset after saving and loading', () => {
    for (const key of Object.keys(PRESETS) as PresetKey[]) expect(presetOf(sanitizeSettings({ ...DEFAULT_SETTINGS, ...PRESETS[key] }))).toBe(key);
  });
  it('is none once a setting is changed', () => expect(presetOf({ ...DEFAULT_SETTINGS, marginMm: 7 })).toBeNull());
});
