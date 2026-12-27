# visits

Version stamp: 3.0.1 (2026-12-27)

Counts visits to the online copy at `siteUrl` (`brand.json`), in Athar, the author's own visitor counter. No other copy has it.

| File | What it holds |
|---|---|
| `visit.js` | The whole counter: one small message when a page opens. `tools/visits.ts` fills in `__SITE_URL__`, `__VISITS_URL__` and `__VISITS_ACCOUNT__` |
| `tools/visits.ts` | Adds `visit.js`, its address in the CSP's `connect-src`, and the visible note to every page. Used by `vite.config.ts` |
| `tools/check-visits.mjs` | `on`: every page counts and says so. `off`: nothing of it is in the build |

## When it is in a build
Only when `DABBASA_VISITS_URL` and `DABBASA_VISITS_ACCOUNT` are both set. `.github/workflows/pages.yml` sets them, and only in the author's repository, so a fork's site has no counter. `npm run build`, the release zip and the portable file never set them; CI and the release check that with `check-visits.mjs ... off`.

## What is sent
The page's path, the site the visitor came from (its address only, not the page), the screen width, and whether the browser is automated. `docs/privacy.html#visits` tells users this. Change both together.

## Gotchas
- The counter is Dabbasa's own file, not a script loaded from Athar, so `script-src` stays `'self'` and no outside code runs on the page that holds the user's images.
- It uses `fetch`, not `sendBeacon`: Athar tells the site from the `Origin` header, and with the page's `no-referrer` policy a beacon would send `null` there.
- The offline cache holds `visit.js`. The app installed from the online copy counts a visit when it opens with internet. Offline, the message fails and is not kept.
- It never sees the app's state. Don't pass it anything about images or PDFs.
