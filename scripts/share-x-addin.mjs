// GitHub Pages serves plain HTML. Keep /x/ usable even with scripts disabled.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const source = read('x-addin.html');
const theme = source.match(/<!-- theme-switcher -->\n([\s\S]*?)\n *<!-- \/theme-switcher -->/);
assert(theme, 'Missing theme switcher in x-addin.html');

// Keep the troubleshooting advice in the guide. The help centre has its own
// site navigation [MBIX-INSTALL help-center.html:47-53] [EXT-HTML-DETAILS].
const help = [
  '<details class="site-kv-actions site-kv-value">',
  '            <summary class="sb-text-link sb-focus-ring">Troubleshoot a missing tab</summary>',
  '            <p class="site-kv-actions">Save your work and close all Excel windows. Reopen Excel and look for <strong>mbiX</strong> next to Home.</p>',
  '          </details>',
].join('\n');

const shared = source
  .replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Generated from x-addin.html by node scripts/share-x-addin.mjs -->')
  .replace(/^ *<!-- portfolio-only -->[\s\S]*?<!-- \/portfolio-only -->\n/gm, '')
  .replace(/^ *<!-- shared-theme-switcher -->$/m, () => theme[1].replace(/^/gm, '  '))
  .replace(/<p [^>\n]*><a [^>\n]*\/help-center\.html">.*?<\/a><\/p>/, help)
  .replaceAll('="assets/', '="../assets/')
  .replaceAll('https://muhammadbayoumi.github.io/x-addin.html', 'https://muhammadbayoumi.github.io/x/')
  .replace('  <link rel="canonical"', '  <meta name="robots" content="noindex"/>\n  <link rel="canonical"');

assert(!/<(?:header|nav|footer)\b|portfolio-only|shared-theme-switcher/.test(shared));
assert(shared.includes('id="theme-trigger"') && shared.includes(help));
for (const [link, href] of shared.matchAll(/<a\b[^>]*?\bhref=["']([^"']*)["']/gi)) {
  assert(href.startsWith('https://github.com/muhammadbayoumi/mbiX-hub/releases'), link);
}

if (process.argv.includes('--check')) {
  assert(read('x/index.html') === shared, 'Refresh /x/ with node scripts/share-x-addin.mjs');
} else {
  mkdirSync(new URL('x/', root), { recursive: true });
  writeFileSync(new URL('x/index.html', root), shared);
}
