<p align="center"><img src="public/icons/icon.svg" width="96" height="96" alt=""></p>

<h1 align="center">Dabbasa · دبّاسة</h1>

<p align="center"><strong>Staple your photos into one PDF.</strong><br>
Turn photos, scans and screenshots into one tidy PDF. Works offline, and your images never leave your computer or phone.</p>

<p align="center">
  <a href="https://ahmedelbedfy.github.io/dabbasa/">Open the app</a> ·
  <a href="https://ahmedelbedfy.github.io/dabbasa/docs/">Guide</a> ·
  <a href="https://github.com/AhmedElbedfy/dabbasa/releases">Download</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

![Dabbasa with four images added, the four starting points and a preview of the pages](docs/img/app-light.png)

**Version 3.0.1** (called Sahifa before 3.0) · GPL-3.0 · No uploads, no account, no cookies

## Features

| | |
|---|---|
| **Add images any way** | Choose files, drop them anywhere, paste with Ctrl+V, or take a photo on a phone. JPG, PNG, WebP, GIF, BMP, AVIF. |
| **Order them** | Drag, arrow buttons, sort by name, date or size, rotate, undo and redo. |
| **One tap to start** | Document, Clean scan, ID card or Photos. Every other setting waits under More options. |
| **Clean scan** | Whitens the paper and removes shadows from photos of documents. Coloured stamps keep their colour. |
| **Lay out pages** | A4, Letter, Legal, A3, A5 or the image's own size; 1, 2 or 4 per page; margins; fit or fill. |
| **Control size** | Best, balanced or small file size; black and white; page numbers; title and author. |
| **See it first** | Live preview of every page, drawn with the same layout code as the PDF. |
| **Private** | Everything happens in the browser. GPS and camera data are removed from photos. |
| **Anywhere** | Installs as an app on Windows, Android and iPhone, and works offline. English and Arabic, light and dark. |

## Use it

- **Online:** open the [app](https://ahmedelbedfy.github.io/dabbasa/). To install it, use the install button in Edge or Chrome, or **Add to Home Screen** on a phone.
- **On your PC, no install:** download `dabbasa-vX.Y.Z.zip` from [Releases](https://github.com/AhmedElbedfy/dabbasa/releases), unzip it, and double-click **Dabbasa.html**. It works offline in any modern browser.
- **On a web server:** host the `for-web-servers` folder from the same zip. See [Install and offline use](https://ahmedelbedfy.github.io/dabbasa/docs/install.html).

## Develop

```bash
npm ci
npm run dev       # http://localhost:5173
npm test
npm run build     # dist/
```

Node 22 or newer. Start with [AGENTS.md](AGENTS.md) for the folder map, conventions and threat model, and [CONTRIBUTING.md](CONTRIBUTING.md) for how to send changes.

## Privacy and security

Your images, file names and PDFs never leave your device, and Dabbasa keeps nothing but your settings.

- **The online copy** at <https://ahmedelbedfy.github.io/dabbasa/> counts visits with Athar, the author's own visitor counter, without cookies, and says so on the page.
- **Copies you download or host** hold no counter and make no network calls once loaded.

Read [how your data is handled](https://ahmedelbedfy.github.io/dabbasa/docs/privacy.html), and report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

Copyright (C) 2025-2026 Ahmed Khaled.

Dabbasa is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See [LICENSE](LICENSE).
