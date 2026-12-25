// Stamps ?v=<content hash> on the local files that the pages and stylesheets load, so a changed file gets a new address.
//   node tools/version.mjs           write
//   node tools/version.mjs --check   write nothing, exit 1 if a stamp is old
import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

process.chdir(join(import.meta.dirname, '..'));
const URLS = /((?:src|href)="|url\(["']?)([^"'():?#]+\.(?:css|js|png|svg|webp|woff2))(?:\?v=\w*)?(?=["')])/g;

const stamp = (file) => readFileSync(file, 'utf8').replace(URLS, (_, before, url) => `${before}${url}?v=${hash(join(dirname(file), url))}`);
// A stylesheet is hashed with its own stamps in place, so a new font or picture also renews the stylesheet's address.
const hash = (file) => createHash('sha256').update(file.endsWith('.css') ? stamp(file) : readFileSync(file)).digest('hex').slice(0, 10);

const old = globSync(['*.html', 'apps/*.html', 'css/*.css', 'apps/*.css']).filter((file) => stamp(file) !== readFileSync(file, 'utf8'));
if (process.argv.includes('--check')) {
  if (old.length) { console.error(`Old stamps in ${old.join(', ')}. Run: node tools/version.mjs`); process.exit(1); }
} else {
  for (const file of old) writeFileSync(file, stamp(file));
  console.log(old.length ? `Stamped ${old.join(', ')}` : 'Nothing to stamp');
}
