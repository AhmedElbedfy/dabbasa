import { describe, expect, it } from 'vitest';
import { cleanScan } from './clean';

/** A yellowish page that gets darker to the right, with black lines and one red stamp. */
function page(w: number, h: number): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const light = 1 - (0.45 * x) / w;
      const ink = y % 12 < 2 && x % 40 < 30;
      const stamp = x > 60 && x < 74 && y > 63 && y < 70;
      const [r, g, b] = ink ? [30, 30, 30] : stamp ? [200, 40, 40] : [235, 225, 195];
      d.set([r * light, g * light, b * light, 255], (y * w + x) * 4);
    }
  }
  return d;
}

describe('cleanScan', () => {
  const w = 240;
  const h = 240;
  const d = page(w, h);
  cleanScan(d, w, h);
  const at = (x: number, y: number) => [...d.slice((y * w + x) * 4, (y * w + x) * 4 + 4)];

  it('turns the paper white on the bright and the shaded side', () => {
    for (const x of [35, 115, 235]) expect(Math.min(...at(x, 126).slice(0, 3))).toBeGreaterThan(245);
  });
  it('keeps ink dark', () => {
    for (const x of [5, 205]) expect(Math.max(...at(x, 120).slice(0, 3))).toBeLessThan(40);
  });
  it('keeps coloured stamps coloured', () => {
    const [r, g] = at(66, 66);
    expect(r - g).toBeGreaterThan(100);
  });
  it('leaves transparency alone', () => expect(at(10, 10)[3]).toBe(255));
});
