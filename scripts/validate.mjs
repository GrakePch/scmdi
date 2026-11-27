import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { catalogRevision } from './catalog-review.mjs';
import { validateCatalog } from './validation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const filename = `${root}/icons/catalog.json`;
const catalog = JSON.parse(fs.readFileSync(filename, 'utf8'));
const errors = validateCatalog(catalog, { release: process.argv.includes('--release') });
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else if (process.argv.includes('--refresh-revision')) {
  const revision = catalogRevision(catalog.icons);
  if (revision !== catalog.revision) {
    catalog.revision = revision;
    fs.writeFileSync(filename, JSON.stringify(catalog, null, 2) + '\n');
  }
  console.log(`Catalog revision: ${revision}`);
} else {
  console.log(`Validated ${catalog.icons.length} entries (${new Set(catalog.icons.map(icon => icon.path)).size} distinct paths).`);
}
