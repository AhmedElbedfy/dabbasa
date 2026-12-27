# AGENTS.md: guide for AI assistants (and people)

Dabbasa turns images into a PDF entirely in the browser. It is a static web app: TypeScript, Vite, one runtime library (`pdf-lib`), no framework, no server. The author's online copy counts visits (`src/features/visits/`); no other copy does.

## Map

```
index.html              App shell. %PLACEHOLDERS% are filled from brand.json at build time.
brand.json              Name, tagline, colours, links. Renaming the app starts here.
vite.config.ts          Build: brand placeholders, docs nav, web manifest, service worker; --mode portable makes the one-file build.
ar/index.html           Arabic page for search engines; opens the app with ?lang=ar.
public/                 Copied as is: icons, boot.js (theme/language before first paint), favicon.
src/main.ts             Controller: state, undo/redo, events, wiring the features together.
src/styles.css          App styles. Theme colours are CSS custom properties.
src/core/               Types, store, settings (with checks), one-tap presets.
src/fonts/              Lalezar, the headline font (OFL licence beside it). Bundled, never fetched.
src/features/import/    Accepted types, limits, decoding files.
src/features/arrange/   Move, sort, rotate, remove (pure).
src/features/layout/    Page geometry, shared by preview and PDF (pure).
src/features/imaging/   EXIF, metadata removal, quality plan, clean scan, redraw.
src/features/pdf/       pdf-lib PDF builder and per-image preparation.
src/features/ui/        Cards, page preview, toasts, theme, the stapler drawing.
src/features/i18n/      English and Arabic strings.
src/features/pwa/       Service worker template and registration.
src/features/visits/    Visit counter, added only when the online copy is published.
docs/                   The guide (GitHub Pages). nav.json lists the pages.
tests/fixtures/         Small images used by tests.
tools/search.ts         Canonical links, share preview, structured data and sitemap, added to every page at build.
tools/offline.ts        Names the offline cache after what is in every file.
tools/visits.ts         Puts the visit counter and its note in the online copy's pages.
tools/check-visits.mjs  Check that a build has the counter (on) or nothing of it (off).
tools/check-notes.mjs   CI check: NOTES.md present, stamped, and updated with code.
```

Each folder under `src/features/` and `src/core` has a `NOTES.md`: read it before you change that folder.

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install exactly what `package-lock.json` lists |
| `npm run dev` | Dev server at http://localhost:5173 (no service worker) |
| `npm test` | Vitest unit tests |
| `npm run typecheck` | TypeScript, strict |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run build:portable` | One-file build to `dist-portable/index.html` (released as `Dabbasa.html`, opens from disk); check it with `node tools/check-portable.mjs` |
| `node tools/check-visits.mjs dist off` | After a build: nothing of the visit counter is in it. CI and releases run it |
| `node tools/check-notes.mjs origin/main` | The notes check CI runs on pull requests |

## Conventions

- **Every change keeps notes current.** If you touch code in a folder, update its `NOTES.md` and set its `Version stamp: X.Y.Z (YYYY-MM-DD)` line to the version being worked on. CI fails a pull request that changes code without its notes. Write notes by hand; never generate them from code.
- **Versions** follow semver. A release bumps `package.json`, adds a `CHANGELOG.md` entry and an entry with `id="vX.Y.Z"` in `docs/changelog.html` (CI checks both).
- **Pure where possible.** Logic that can run in Node (layout, arrange, settings, EXIF, metadata, plan, PDF build) stays free of the DOM and has tests next to it (`*.test.ts`).
- **Immutable state.** The store replaces state; list operations return new arrays. Undo and redo keep old arrays.
- **Text.** All UI text goes through `t()` or `data-i18n` attributes, in both `en` and `ar`.
- **No `innerHTML` with user data.** `ICONS` are the only markup strings, and they are static.
- **No inline scripts or `style=` attributes**: the CSP blocks them. Set styles with `element.style.x`. The one exception is the JSON-LD data block from `tools/search.ts`: browsers never run it.
- **Name.** The app is Dabbasa (it was Sahifa before 3.0). Since 3.0.1 the repository and its address carry the new name too. Keep the `settings.v1` key and the manifest `id`: changing them loses saved settings and breaks installed copies.
- **Relative paths** (`./`) everywhere, so the app works under any folder.
- **Docs**: example data uses made-up names and documentation IPs (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) if ever needed. No real company names or credentials.

## Search engines

- `searchTitle` and `searchDescription` in `brand.json` are the app page's title and description. Each guide page has its own in its `<head>`.
- `tools/search.ts` adds canonical links (to `siteUrl`), Open Graph tags, `hreflang` between `/` and `/ar/`, and JSON-LD. It also writes `sitemap.xml`. The portable build has none of this.
- A new page goes in `docs/nav.json` (it then joins the sitemap).
- Paste the Google Search Console or Bing code into `googleSiteVerification` or `bingSiteVerification` in `brand.json`. The code is public by design, not a secret.
- `robots.txt` is only read at the root of a domain, so one in this project would do nothing on GitHub Pages.
- State only what is true. No invented ratings or reviews in the structured data.

## How to add a feature

1. Decide which folder owns it, or add `src/features/<name>/` with an `index`-style module, tests and a `NOTES.md`.
2. Put pure logic in its own file with tests. Keep browser-only code (canvas, DOM) in separate files.
3. Wire it up in `src/main.ts` and, for UI, in `index.html` and `src/styles.css`.
4. Add text in both languages.
5. Update the guide in `docs/` when users will see the change.
6. Run `npm test`, `npm run build`, and check the app in a browser at desktop and phone width, light and dark, English and Arabic.

## Threat model

**What it protects:** the user's images and the personal data in them (GPS location, camera, dates), and the integrity of the PDF the user gets.

**Who can reach it:** anyone who opens the page. There is no server side, no account and no stored user data beyond settings in `localStorage`.

| Risk | How it's handled |
|---|---|
| Images leaking off the device | Images are never put in a request. CSP `connect-src 'self'`, plus Athar's address in the online copy only; `script-src 'self'` everywhere, so no outside code runs next to the images. The service worker answers only same-origin GETs from its cache. No fonts or CDNs. |
| Personal metadata ending up in shared PDFs | `stripJpegMetadata` removes EXIF, XMP, IPTC and comments from kept JPEGs; redrawn images carry none; PNG pixels are re-encoded by pdf-lib. |
| Script injection (file names, settings) | User text only through `textContent`; strict CSP with no inline code; settings validated by `sanitizeSettings`. |
| Malicious image files | Decoded by the browser's sandboxed decoders; type allow-list (no SVG); 60 MB and 120 MP limits. |
| Supply chain | One pinned runtime dependency with a lock file; `npm audit` and gitleaks in CI; Dependabot; GitHub Actions pinned to commit SHAs. |
| The visit counter growing or reaching downloads | `visit.js` is Dabbasa's own file and a test fixes the exact fields it sends. It is added only when `pages.yml` sets its two settings, does nothing at any address but `siteUrl`, and `check-visits.mjs ... off` fails a release that holds it. |
| Tampered downloads | Releases built in CI from tags, with SHA-256 files; the guide shows how to check them. |
| Clickjacking | `frame-ancestors` can't be set by a meta tag; on GitHub Pages this is accepted (no actions to trick a user into; nothing leaves the device). Self-hosters should send the header (see SECURITY.md). |

**Outbound calls:** none in downloads, self-hosted copies and forks. In the author's online copy, one: `POST https://athar.elbedfy.workers.dev/count` when a page opens, with the page's path, the site before it, the screen width and an automation flag. Everything else the page loads is its own files.

Update this section when exposure changes (for example, if a server or sync feature is ever added).
