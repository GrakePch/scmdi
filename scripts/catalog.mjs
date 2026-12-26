import catalog from '../icons/catalog.json' with { type: 'json' };
import actions from '../icons/actions.json' with { type: 'json' };
import pkg from '../packages/js/package.json' with { type: 'json' };
import workspace from '../package.json' with { type: 'json' };
import { mdiUrl, resolveIcons } from '../apps/catalog/src/library.mjs';
import { upstreamPath, validateCatalog } from './validation.mjs';

export function loadIcons({ release = false } = {}) {
  const errors = validateCatalog(catalog, { actions, release });
  if (errors.length) throw new Error(errors.join('\n'));
  return resolveIcons(catalog.icons, actions);
}

export function artworkNotice({ source, mdi, path }) {
  const parts = [];
  if (source === 'original') parts.push('Original SCMDI artwork.');
  if (source === 'game-inspired') parts.push('Game-inspired artwork by SCMDI.');
  if (mdi) {
    if (source === 'mdi-original') {
      parts.push(`Original MDI ${mdi}.`);
      if (path !== upstreamPath(mdi)) parts.push('Path data reserialized by SCMDI.');
    } else {
      parts.push(`Includes modified artwork from MDI ${mdi}.`);
    }
    parts.push(`@mdi/js ${workspace.dependencies['@mdi/js']}. ${mdiUrl(mdi)}`);
  }
  return [...parts, pkg.license].join(' ');
}
