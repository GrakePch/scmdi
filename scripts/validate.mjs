import catalog from '../icons/catalog.json' with { type: 'json' };
import actions from '../icons/actions.json' with { type: 'json' };
import { validateCatalog } from './validation.mjs';

const errors = validateCatalog(catalog, { actions, release: process.argv.includes('--release') });
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  const paths = new Set(catalog.icons.filter(icon => icon.path).map(icon => icon.path));
  console.log(`Validated ${catalog.icons.length} entries (${paths.size} distinct paths) and ${Object.keys(actions).length} actions.`);
}
