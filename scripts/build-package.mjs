import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { artworkNotice, loadIcons } from './catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const icons = loadIcons();
const dir = `${root}/packages/js`;
await fs.mkdir(`${dir}/dist`, { recursive: true });
const header = `/* SCMDI icon paths — Apache License 2.0.\n * Includes original artwork, MDI references and adapted artwork.\n * See individual export comments and THIRD_PARTY_NOTICES.md for attribution and modification notices.\n * The full license is in LICENSE.\n */\n`;
const esm = [header];
const cjs = [header, '"use strict";'];
const types = ['/** SCMDI SVG icon paths. See LICENSE and THIRD_PARTY_NOTICES.md for licensing and source attribution. */'];

// Emit shared paths before their aliases, independent of catalog order.
const originals = icons.filter(icon => !icon.aliasOf);
for (const icon of [...originals, ...icons.filter(icon => icon.aliasOf)]) {
  const comment = '// ' + artworkNotice(icon);
  esm.push(comment, `export const ${icon.exportName} = ${icon.aliasOf ?? JSON.stringify(icon.path)};`);
  cjs.push(comment, `exports.${icon.exportName} = ${icon.aliasOf ? 'exports.' + icon.aliasOf : JSON.stringify(icon.path)};`);
  types.push(`export declare const ${icon.exportName}: string;`);
}
await Promise.all([
  fs.writeFile(`${dir}/dist/index.js`, esm.join('\n') + '\n'),
  fs.writeFile(`${dir}/dist/index.cjs`, cjs.join('\n') + '\n'),
  fs.writeFile(`${dir}/dist/index.d.ts`, types.join('\n') + '\n'),
  ...['LICENSE', 'THIRD_PARTY_NOTICES.md'].map(name => fs.copyFile(`${root}/${name}`, `${dir}/${name}`)),
]);
console.log(`Built ${icons.length} exports from ${originals.length} distinct paths; no runtime dependencies.`);
