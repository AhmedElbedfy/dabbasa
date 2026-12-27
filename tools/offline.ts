// The name of the offline cache. Used by vite.config.ts at build time.
import { createHash } from 'node:crypto';

/**
 * A browser replaces its saved copy only when sw.js changes, and this name is the part of sw.js that changes.
 * So it covers what is inside every file: a page or visit.js can change while its name stays the same.
 */
export function cacheName(version: string, files: Map<string, string | Uint8Array>): string {
  const hash = createHash('sha256');
  for (const name of [...files.keys()].sort()) {
    hash.update(`${name}\n`).update(createHash('sha256').update(files.get(name)!).digest());
  }
  return `app-${version}-${hash.digest('hex').slice(0, 12)}`;
}
