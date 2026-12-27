# ui

Version stamp: 3.0.1 (2026-12-27)

Drawing the page. No framework: plain DOM, with keyed updates for the cards.

| File | What it holds |
|---|---|
| `dom.ts` | `$`, static `ICONS` (never mixed with user text), `iconButton`, `drawTurned` (draw a turned image into a box), `sharpCanvas`, `thumbFor` (the thumbnail, cleaned when Clean scan is on, kept per image) |
| `cards.ts` | `renderCards` (reuses cards by id, redraws a thumbnail only when its turn or Clean scan changes), `wireCards` (buttons and drag-and-drop, right-to-left aware) |
| `preview.ts` | `renderPreview`: small pages drawn with `layoutSheet`, up to 24 pages |
| `stapler.ts` | The stapler drawing, put into every `[data-stapler]`. `styles.css` moves its `.arm` |
| `toast.ts` | Messages with an optional Undo or other action |
| `theme.ts` | `applyTheme` (`data-theme` on `<html>`; none means follow the system) |

## Rules
- User text (file names) goes in `textContent` only. The CSP blocks inline scripts and styles, so set styles through `element.style`, not `style=` attributes or `setAttribute('style')`.
- Check changes at desktop and phone width (the Staple bar is fixed to the bottom under 960 px).

## Gotchas
- Safari has no `CanvasRenderingContext2D.filter`: gray previews use a CSS class instead.
