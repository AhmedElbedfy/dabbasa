// Visit counting for the online copy only. Used by vite.config.ts at build time.
// Without the two settings below, a build holds nothing of it: see src/features/visits/NOTES.md.
import { ar, en } from '../src/features/i18n/strings';

export interface Visits {
  /** Address of the counter, such as https://stats.example.com */
  url: string;
  /** The account the visits belong to. Public by design. */
  account: string;
}

export function visitsFrom(env: Record<string, string | undefined>): Visits | null {
  const url = env.DABBASA_VISITS_URL?.trim() ?? '';
  const account = env.DABBASA_VISITS_ACCOUNT?.trim() ?? '';
  if (!url && !account) return null;
  if (!/^https:\/\/[a-z0-9.-]+$/.test(url)) throw new Error('DABBASA_VISITS_URL must look like https://stats.example.com');
  if (!/^[a-z0-9]{16,40}$/.test(account)) throw new Error('DABBASA_VISITS_ACCOUNT must be 16 to 40 lower case letters and digits');
  return { url, account };
}

/** Adds the counter, its address in the CSP and the visible note to one page. `path` is like "/docs/faq.html". */
export function visitPage(html: string, path: string, visits: Visits | null): string {
  if (!visits) return html;
  const up = '../'.repeat(path.replace(/^\//, '').split('/').length - 1) || './';
  const arabic = path.startsWith('/ar/');
  const text = arabic ? ar : en;
  const i18n = (key: string) => (path === '/index.html' ? ` data-i18n="${key}"` : '');
  const lang = arabic ? ' hreflang="en"' : '';
  const note =
    `<p class="visit-note"><span${i18n('visits.note')}>${text['visits.note']}</span> ` +
    `<a href="${up}docs/privacy.html#visits"${lang}${i18n('visits.more')}>${text['visits.more']}</a></p>`;
  const replaceOnce = (page: string, find: RegExp, to: (match: string, ...groups: string[]) => string) => {
    if (!find.test(page)) throw new Error(`${path}: nothing matches ${find}, so visits can't be counted`);
    return page.replace(find, to);
  };
  let out = replaceOnce(html, /(http-equiv="Content-Security-Policy" content=")([^"]*)"/, (_m, start, csp) =>
    /connect-src /.test(csp)
      ? `${start}${csp.replace(/connect-src [^;]*/, (d) => `${d} ${visits.url}`)}"`
      : `${start}${csp}; connect-src 'self' ${visits.url}"`,
  );
  out = replaceOnce(out, /<\/head>/, () => `  <script defer src="${up}visit.js"></script>\n</head>`);
  return replaceOnce(out, /<\/footer>/, () => `${note}</footer>`);
}

/** Fills in src/features/visits/visit.js. */
export function visitScript(template: string, siteUrl: string, visits: Visits): string {
  return template
    .replace('__SITE_URL__', () => JSON.stringify(siteUrl))
    .replace('__VISITS_URL__', () => JSON.stringify(visits.url))
    .replace('__VISITS_ACCOUNT__', () => JSON.stringify(visits.account));
}
