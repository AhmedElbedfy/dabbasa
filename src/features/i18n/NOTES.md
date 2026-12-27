# i18n

Version stamp: 3.0.0 (2026-12-27)

English and Arabic text.

| File | What it holds |
|---|---|
| `strings.ts` | `en` (the key list) and `ar`. `{name}` marks values filled in at run time |
| `i18n.ts` | `setLang` (sets `lang` and `dir`), `t(key, vars)`, `translateAll` for `data-i18n`, `data-i18n-aria`, `data-i18n-title`, `formatBytes` |

## How to add text
Add the key to `en` and `ar`, then use `t('key')` or a `data-i18n="key"` attribute. `i18n.test.ts` fails if a key or a placeholder is missing in either language.

## Gotchas
- The name is written in each language under `app.name`; `brand.json` has the English one.
- `about.*` is also written in English in `index.html`, because search engines read that text. Change both. The Arabic search page is `ar/index.html`.
- `visits.*` is the note about visit counting. `tools/visits.ts` puts it in the online copy's pages, Arabic page included; other builds don't show it. Keep it true: see `src/features/visits/NOTES.md`.
- `t` returns plain text. Always put it in `textContent`, never `innerHTML`.
- Numbers in values are formatted for the language (Arabic-Indic digits in Arabic).
