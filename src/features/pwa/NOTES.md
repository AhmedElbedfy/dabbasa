# pwa

Version stamp: 3.0.1 (2026-12-27)

Offline use and install.

| File | What it holds |
|---|---|
| `sw-template.js` | The service worker. `vite.config.ts` (plugin `offline-app`) fills in the cache name and the list of every built file, and writes `dist/sw.js` |
| `register.ts` | Registers `./sw.js` in production builds, offers a reload when a new version is waiting, and says when the app is ready offline |

The web app manifest is also written by `vite.config.ts` from `brand.json` (name, colours, icons, `file_handlers` for "Open with"). Its `id` is `dabbasa`: browsers read it from the root of the address, so `./` would be the same for every app on one github.io address. Don't change it, or installed copies stop matching.

## Gotchas
- The worker answers only same-origin GET requests and never calls out.
- Browsers replace a saved copy only when `sw.js` changes. The cache name in it covers the version and what is inside every file (`tools/offline.ts`), so any change to the build reaches saved copies, also in files whose names never change, such as the pages and `visit.js`. Old caches are deleted on activate.
- Install asks the server for every file (`cache: 'reload'`). GitHub Pages lets browsers keep a page for a few minutes, and without this an update could save that older page again.
- Paths are relative (`./`), so the app works under any folder, such as a renamed GitHub Pages repo.
- Not registered in `npm run dev`, in the one-file portable build (`__PORTABLE__`), or on `file://`.

## The portable build
`vite build --mode portable` (plugin `portable-single-file` in `vite.config.ts`) puts the script, styles and icon inline in one HTML file, allowed by SHA-256 hashes in its CSP, because browsers refuse module scripts from `file://`. It has no service worker or manifest (it is already a local file), and its guide links point to the published site. `tools/check-portable.mjs` checks it in CI.
