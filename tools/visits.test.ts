import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { visitPage, visitScript, visitsFrom } from './visits';

const visits = { url: 'https://stats.example.com', account: 'abcdefghij0123456789' };
const siteUrl = 'https://me.example/dabbasa/';
const page = (csp: string) =>
  `<head><meta http-equiv="Content-Security-Policy" content="${csp}">\n</head><body><footer>x</footer></body>`;

describe('build settings', () => {
  it('is off unless both are set', () => {
    expect(visitsFrom({})).toBeNull();
    expect(visitsFrom({ DABBASA_VISITS_URL: '', DABBASA_VISITS_ACCOUNT: '' })).toBeNull();
    expect(visitsFrom({ DABBASA_VISITS_URL: visits.url, DABBASA_VISITS_ACCOUNT: visits.account })).toEqual(visits);
  });
  it('refuses half or odd settings', () => {
    expect(() => visitsFrom({ DABBASA_VISITS_URL: visits.url })).toThrow();
    expect(() => visitsFrom({ DABBASA_VISITS_ACCOUNT: visits.account })).toThrow();
    expect(() => visitsFrom({ DABBASA_VISITS_URL: "https://x.example; script-src *", DABBASA_VISITS_ACCOUNT: visits.account })).toThrow();
  });
});

describe('pages', () => {
  it('leaves a page alone when off', () => {
    const html = page("default-src 'self'");
    expect(visitPage(html, '/index.html', null)).toBe(html);
  });
  it('opens connect-src only, and says so on the page', () => {
    const app = visitPage(page("script-src 'self'; connect-src 'self'; object-src 'none'"), '/index.html', visits);
    expect(app).toContain("script-src 'self'; connect-src 'self' https://stats.example.com; object-src 'none'");
    expect(app).toContain('<script defer src="./visit.js">');
    expect(app).toContain('data-i18n="visits.note"');
    expect(app).toContain('href="./docs/privacy.html#visits"');
  });
  it('works for pages in folders, in their own language', () => {
    const arabic = visitPage(page("default-src 'self'"), '/ar/index.html', visits);
    expect(arabic).toContain("default-src 'self'; connect-src 'self' https://stats.example.com");
    expect(arabic).toContain('<script defer src="../visit.js">');
    expect(arabic).toContain('أثر');
    expect(arabic).not.toContain('data-i18n');
  });
  it('fails the build rather than count without the note', () => {
    expect(() => visitPage(page("default-src 'self'").replace('</footer>', ''), '/index.html', visits)).toThrow();
  });
});

describe('visit.js', () => {
  const source = visitScript(readFileSync(new URL('../src/features/visits/visit.js', import.meta.url), 'utf8'), siteUrl, visits);
  function open(url: string, options: { referrer?: string; framed?: boolean; ignore?: boolean; storage?: boolean; offline?: boolean } = {}) {
    const sent: { url: string; body: Record<string, unknown>; init: Record<string, unknown> }[] = [];
    const window: Record<string, unknown> = {};
    window.self = window;
    window.top = options.framed ? {} : window;
    runInNewContext(source, {
      window,
      URL,
      location: new URL(url),
      document: { referrer: options.referrer ?? '' },
      screen: { width: 1440 },
      navigator: { webdriver: false },
      localStorage: {
        getItem: () => {
          if (options.storage === false) throw new Error('blocked');
          return options.ignore ? '1' : null;
        },
      },
      fetch: (to: string, init: { body: string }) => {
        sent.push({ url: to, body: JSON.parse(init.body), init });
        return options.offline ? Promise.reject(new Error('offline')) : Promise.resolve();
      },
    });
    return sent;
  }

  it('sends only the page, the site before it, the screen width and the automation flag', () => {
    const [visit, ...rest] = open('https://me.example/dabbasa/?lang=ar#x', { referrer: 'https://chat.example/room/42?q=secret' });
    expect(rest).toEqual([]);
    expect(visit.url).toBe('https://stats.example.com/count');
    expect(visit.body).toEqual({ a: visits.account, p: '/dabbasa/', r: 'https://chat.example', w: 1440, wd: 0 });
    expect(visit.init.credentials).toBe('omit');
    // A custom header would add a preflight; "no-cors" would hide the Origin the counter needs.
    expect(visit.init.headers).toBeUndefined();
    expect(visit.init.mode).toBeUndefined();
  });
  it('sends nothing from any other address, a frame, or when switched off', () => {
    expect(open('https://other.example/dabbasa/')).toEqual([]);
    expect(open('https://me.example/other/')).toEqual([]);
    expect(open('file:///C:/Dabbasa/index.html')).toEqual([]);
    expect(open('http://localhost:8080/dabbasa/')).toEqual([]);
    expect(open('https://me.example/dabbasa/', { framed: true })).toEqual([]);
    expect(open('https://me.example/dabbasa/', { ignore: true })).toEqual([]);
  });
  it('never breaks the page offline or without storage', async () => {
    expect(open('https://me.example/dabbasa/', { storage: false })).toHaveLength(1);
    expect(open('https://me.example/dabbasa/docs/faq.html', { offline: true })).toHaveLength(1);
    await new Promise((done) => setTimeout(done, 0));
  });
});
