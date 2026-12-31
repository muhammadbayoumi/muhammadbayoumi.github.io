// GitHub Pages serves plain HTML. Keep /x/ usable even with scripts disabled.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const source = read('x-addin.html');
const theme = source.match(/<!-- theme-switcher -->\n([\s\S]*?)\n *<!-- \/theme-switcher -->/);
assert(theme, 'Missing theme switcher in x-addin.html');

const shared = source
  .replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Generated from x-addin.html by node scripts/share-x-addin.mjs -->')
  .replace(/^ *<!-- portfolio-only -->[\s\S]*?<!-- \/portfolio-only -->\n/gm, '')
  .replace(/^ *<!-- shared-theme-switcher -->$/m, () => theme[1].replace(/^/gm, '  '))
  .replaceAll('="assets/', '="../assets/')
  .replaceAll('https://muhammadbayoumi.github.io/x-addin.html', 'https://muhammadbayoumi.github.io/x/')
  .replace('  <link rel="canonical"', '  <meta name="robots" content="noindex"/>\n  <link rel="canonical"');

assert(!/<(?:header|nav|footer)\b|portfolio-only|shared-theme-switcher/.test(shared));
assert(shared.includes('id="theme-trigger"'));
const version = shared.match(/<span data-version>([\d.]+)<\/span>/)?.[1];
assert(version && shared.includes('>' + version + '.zip</span>'), 'Check the fallback ZIP filename');
const zip = 'https://github.com/muhammadbayoumi/mbiX-hub/releases/download/v' + version + '/' + version + '.zip';
const links = [...shared.matchAll(/<a\b[^>]*?\bhref=["']([^"']*)["']/gi)];
assert.deepEqual(links.map(match => match[1]), [zip, zip], 'Only the two ZIP links belong on /x/');

if (process.argv.includes('--check')) {
  assert(read('x/index.html') === shared, 'Refresh /x/ with node scripts/share-x-addin.mjs');
} else {
  mkdirSync(new URL('x/', root), { recursive: true });
  writeFileSync(new URL('x/index.html', root), shared);
}
