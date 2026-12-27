# Changelog

All notable changes are listed here, newest first. Versions follow [semantic versioning](https://semver.org/).

## 3.0.1 (2026-12-27)

Dabbasa has its own address, <https://ahmedelbedfy.github.io/dabbasa/>, and its own repository. The old ones, under the name Sahifa, are closed. Releases before this one stayed there.

### Changed
- Every link in the app, the guide and the download points to the new address. Saved settings carry over in the same browser. If you installed the app from the old address, uninstall it and install it from the new one.
- The installed app has its own identity (`id` in the web app manifest), so a browser that still has the old copy can install this one.
- The settings that switch on visit counting are now `DABBASA_VISITS_URL` and `DABBASA_VISITS_ACCOUNT`.

### Fixed
- The install guide gave the old file name for the download.

## 3.0.0 (2026-12-27)

A new name, **Dabbasa** (دبّاسة, "stapler"), and a simpler app. Saved settings and installed copies carry on.

### Added
- Four starting points: Document, Clean scan, ID card and Photos.
- Clean scan: whitens the paper and removes shadows from photos of documents, on the device. Coloured stamps keep their colour.
- Take a photo, on phones and tablets.
- The app starts in Arabic on a device set to Arabic.

### Changed
- New look, logo and icons, and a headline font that ships with the app.
- The less used settings are under More options. The Staple button stays in view.
- "Reverse order" moved into the Sort menu, and the three theme buttons became one.
- The download is now `dabbasa-vX.Y.Z.zip` with `Dabbasa.html` inside.

## 2.2.1 (2026-12-26)

### Fixed
- Saved and installed copies now get every update. Before, a change inside a page whose file name stayed the same never reached them, and a browser that had opened the app minutes before an update could keep the old page until the next one.
- On wide screens, the note about visit counting sits under the footer links, not beside them.

## 2.2.0 (2026-12-26)

The online copy counts visits, so its author can see whether people use it. Downloads count nothing.

### Added
- The online copy sends one visit count to Athar, the author's own visitor counter, when a page opens: the page, the site before it, the screen width and an automation flag. No cookies, and nothing about images or PDFs. A note at the bottom of every page says so, in English and Arabic, and the guide's Privacy page lists what is sent and kept.
- `tools/check-visits.mjs`: CI and releases fail if the counter is in a download.

### Changed
- The app, README, guide and policies no longer say "no tracking" or "no calls to any server". They say what is true for each copy.

## 2.1.0 (2026-12-22)

Makes Sahifa easier to find in search engines and nicer to share.

### Added
- Arabic page at `/ar/` (تحويل الصور إلى PDF) that opens the app in Arabic. `?lang=ar` or `?lang=en` in a link sets the language.
- A short description under the empty app: how to use it, what it is for, why it is private. It hides once you add images and in the installed app.
- `sitemap.xml`, canonical links, language links, structured data, and a preview card for links shared in chats and social apps.
- Optional Google and Bing ownership codes in `brand.json`.

### Changed
- Page titles and descriptions say what each page helps with.

## 2.0.1 (2026-12-22)

### Fixed
- The download now works on a PC: unzip it and double-click **Sahifa.html**. It is the whole app in one file and runs from disk, offline, in any modern browser. Before, the zip held only web-server files, and opening its `index.html` from disk showed a page that did nothing, because browsers block that kind of app code from local files.

### Changed
- The release zip holds `Sahifa.html`, a `README.txt` on how to open it, the license, and a `for-web-servers` folder with the full app for hosting.
- New build: `npm run build:portable`, checked in CI by `tools/check-portable.mjs`.

## 2.0.0 (2026-12-22)

A full rebuild under a new name, **Sahifa** (صحيفة, "page").

### Added
- Runs in the browser and installs as an app on Windows, Android and iPhone; works offline (service worker).
- WebP, GIF, BMP and AVIF, besides JPG and PNG.
- Drop anywhere, paste with Ctrl+V, "Open with" for the installed app.
- Sort by name (natural order), date or size; reverse; rotate; undo and redo for every list change.
- A3, A5 and "same as image" page sizes; orientation; 1, 2 or 4 images per page; margins; fit or fill.
- Quality presets, black and white, page numbers, title and author.
- Live preview of every page.
- EXIF orientation applied; EXIF, XMP, IPTC and comments removed from photos.
- Share the PDF to other apps where the browser supports it.
- English and Arabic (right to left); light, dark and automatic themes.
- Documentation site with its own light, dark and automatic theme switch, tests, CI, release workflow with SHA-256 checksums.
- GPL-3.0 license, contributing guide, code of conduct, security policy.

### Changed
- Reordering moves an image instead of swapping two.
- Electron is gone: the page has no access to Node or the file system (v1 ran with `nodeIntegration` on and `contextIsolation` off).

### Removed
- The Electron desktop app and its build files.

## 1.1.0 (2025-01-25)
- Electron desktop app: JPG and PNG to PDF; A4, Letter and Legal; optional compression.

## 1.0.0 (2025-01-24)
- First version.
