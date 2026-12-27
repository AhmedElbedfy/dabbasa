import { describe, expect, it } from 'vitest';
import { cacheName } from './offline';

const build = (visit: string) =>
  new Map<string, string | Uint8Array>([
    ['index.html', '<p>page</p>'],
    ['visit.js', visit],
    ['icons/icon.png', new Uint8Array([1, 2, 3])],
  ]);

describe('offline cache name', () => {
  it('changes when a file changes but its name and the version do not', () => {
    expect(cacheName('2.2.0', build('old address'))).not.toBe(cacheName('2.2.0', build('new address')));
  });
  it('stays the same for the same files in any order, so nobody is asked to reload for nothing', () => {
    const files = build('same');
    expect(cacheName('2.2.0', files)).toBe(cacheName('2.2.0', new Map([...files].reverse())));
  });
  it('changes with the version and with a renamed file', () => {
    const files = build('same');
    expect(cacheName('2.2.1', files)).not.toBe(cacheName('2.2.0', files));
    const renamed = new Map(files);
    renamed.delete('visit.js');
    renamed.set('count.js', 'same');
    expect(cacheName('2.2.0', renamed)).not.toBe(cacheName('2.2.0', files));
  });
});
