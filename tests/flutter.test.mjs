import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import catalog from '../icons/catalog.json' with { type: 'json' };
import pkg from '../packages/js/package.json' with { type: 'json' };

// Keep the npm-only CI checks independent of the font and Flutter toolchains.
test('Flutter package tracks the npm version and catalog exports', async () => {
  const dir = new URL('../packages/flutter/', import.meta.url);
  const spec = await readFile(new URL('pubspec.yaml', dir), 'utf8');
  const dart = await readFile(new URL('lib/scmdi.dart', dir), 'utf8');
  const hint = 'Regenerate packages/flutter with npm run build:flutter';
  assert.equal(spec.match(/^version: (.+)$/m)?.[1], pkg.version, hint);
  const fields = Array.from(dart.matchAll(/static const (\w+) =/g), match => match[1]);
  const expected = catalog.icons.map(({ exportName }) =>
    exportName[5].toLowerCase() + exportName.slice(6));
  assert.deepEqual(fields.sort(), expected.sort(), hint);
});
