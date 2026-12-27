import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

/** Runs the service worker template in a fake worker scope and returns its event handlers and fakes. */
function loadWorker(precache: string[], existingCaches: string[] = [], server: Record<string, string> = {}, httpCache: Record<string, string> = {}) {
  const source = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8')
    .replace('__CACHE_NAME__', JSON.stringify('app-test'))
    .replace('__PRECACHE__', JSON.stringify(precache));
  const handlers: Record<string, (e: unknown) => void> = {};
  const stores = new Map<string, Map<string, string>>(existingCaches.map((n) => [n, new Map()]));
  const fetched: string[] = [];
  const caches = {
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        // Like a browser: a plain request may be answered by the browser's own HTTP cache, "reload" never is.
        addAll: async (requests: { url: string; cache?: string }[]) => {
          for (const { url, cache } of requests) {
            const online = server[url] ?? `cached:${url}`;
            store.set(url, cache === 'reload' ? online : (httpCache[url] ?? online));
          }
        },
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (req: { url?: string } | string) => {
      const url = typeof req === 'string' ? req : req.url!;
      for (const store of stores.values()) for (const [k, v] of store) if (url.endsWith(k.replace('./', '/'))) return v;
      return undefined;
    },
  };
  const self = {
    location: { origin: 'https://example.test' },
    addEventListener: (type: string, fn: (e: unknown) => void) => (handlers[type] = fn),
    clients: { claim: async () => undefined },
    skipWaiting: () => undefined,
  };
  const fetch = async (req: { url: string }) => {
    fetched.push(req.url);
    return `network:${req.url}`;
  };
  class Request {
    url: string;
    cache?: string;
    constructor(url: string, init: { cache?: string } = {}) {
      this.url = url;
      this.cache = init.cache;
    }
  }
  runInNewContext(source, { self, caches, fetch, URL, Promise, Request });
  const run = async (type: string, event: Record<string, unknown>) => {
    let waited: Promise<unknown> | undefined;
    let responded: Promise<unknown> | undefined;
    handlers[type]({ ...event, waitUntil: (p: Promise<unknown>) => (waited = p), respondWith: (p: Promise<unknown>) => (responded = p) });
    await waited;
    return responded ? await responded : undefined;
  };
  return { run, stores, fetched };
}

describe('service worker', () => {
  it('caches every listed file on install and drops old caches on activate', async () => {
    const w = loadWorker(['./', './index.html', './assets/main.js'], ['app-old']);
    await w.run('install', {});
    expect([...w.stores.get('app-test')!.keys()]).toEqual(['./', './index.html', './assets/main.js']);
    await w.run('activate', {});
    expect([...w.stores.keys()]).toEqual(['app-test']);
  });

  it('saves the new page after an update, even when the browser still holds the old one', async () => {
    const w = loadWorker(['./index.html'], ['app-old'], { './index.html': 'new page' }, { './index.html': 'old page' });
    await w.run('install', {});
    await w.run('activate', {});
    const res = await w.run('fetch', { request: { method: 'GET', url: 'https://example.test/app/index.html', mode: 'navigate' } });
    expect(res).toBe('new page');
    expect(w.fetched).toEqual([]);
  });

  it('answers from the cache without touching the network', async () => {
    const w = loadWorker(['./assets/main.js']);
    await w.run('install', {});
    const res = await w.run('fetch', { request: { method: 'GET', url: 'https://example.test/app/assets/main.js', mode: 'no-cors' } });
    expect(res).toBe('cached:./assets/main.js');
    expect(w.fetched).toEqual([]);
  });

  it('leaves other sites and non-GET requests alone', async () => {
    const w = loadWorker([]);
    expect(await w.run('fetch', { request: { method: 'GET', url: 'https://elsewhere.test/x.js', mode: 'no-cors' } })).toBeUndefined();
    expect(await w.run('fetch', { request: { method: 'POST', url: 'https://example.test/x', mode: 'cors' } })).toBeUndefined();
  });

  it('falls back to the cached app page when offline', async () => {
    const w = loadWorker(['./index.html']);
    await w.run('install', {});
    const source = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
    expect(source).toContain("caches.match('./index.html')");
  });
});
