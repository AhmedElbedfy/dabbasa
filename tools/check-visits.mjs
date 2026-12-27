#!/usr/bin/env node
// Checks a build for the visit counter.
// off: the build holds nothing of it (releases, the portable file, any copy people run themselves).
// on:  every page of the online copy counts visits, says so, and opens connect-src only.
// Usage: node tools/check-visits.mjs <folder> <on|off>
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [folder = 'dist', want = 'off'] = process.argv.slice(2);
if (!['on', 'off'].includes(want)) throw new Error('say on or off');
const list = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? list(join(dir, n)) : [join(dir, n)]));
const pages = list(folder).filter((f) => f.endsWith('.html'));
const errors = [];
if (!pages.length) errors.push(`${folder}: no pages found`);

const script = join(folder, 'visit.js');
if (want === 'on') {
  if (!existsSync(script)) errors.push('visit.js is missing');
  else {
    const code = readFileSync(script, 'utf8');
    if (/__[A-Z_]+__/.test(code)) errors.push('visit.js has an empty placeholder');
  }
  if (!readFileSync(join(folder, 'sw.js'), 'utf8').includes('"./visit.js"')) errors.push('sw.js does not cache visit.js');
} else if (existsSync(script)) errors.push('visit.js is in the build');

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1];
  if (!csp) {
    errors.push(`${file}: no Content-Security-Policy`);
    continue;
  }
  const outside = csp.split(';').map((d) => d.trim()).filter((d) => /https?:/.test(d));
  const loads = /<script[^>]+src="[^"]*visit\.js"/.test(html);
  const note = html.includes('class="visit-note"');
  if (want === 'off') {
    if (loads || note) errors.push(`${file}: counts visits or says it does`);
    if (outside.length) errors.push(`${file}: the CSP lets in another site: ${outside.join('; ')}`);
  } else {
    if (!loads) errors.push(`${file}: visit.js is not loaded`);
    if (!note) errors.push(`${file}: the note for visitors is missing`);
    if (outside.length !== 1 || !/^connect-src 'self' https:\/\/[^ ]+$/.test(outside[0])) errors.push(`${file}: only connect-src may name one other site, found: ${outside.join('; ') || 'none'}`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${folder}: visit counting is ${want} (${pages.length} pages)`);
