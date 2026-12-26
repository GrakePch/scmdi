import Ajv from 'ajv/dist/2020.js';
import mdi from '@mdi/js';
import catalogSchema from '../icons/catalog.schema.json' with { type: 'json' };
import actionsSchema from '../icons/actions.schema.json' with { type: 'json' };
import { iconSlug } from '../apps/catalog/src/library.mjs';

const ajv = new Ajv({ allErrors: true });
const checkIcons = ajv.compile(catalogSchema);
const checkActions = ajv.compile(actionsSchema);

export function upstreamPath(name) {
  const key = 'mdi' + name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
  return mdi[key];
}

export function validateCatalog(catalog, { actions = {}, release = false } = {}) {
  const errors = [];
  if (!checkIcons(catalog)) errors.push(ajv.errorsText(checkIcons.errors, { dataVar: 'catalog' }));
  if (!checkActions(actions)) errors.push(ajv.errorsText(checkActions.errors, { dataVar: 'actions' }));
  if (errors.length) return errors;

  const byName = new Map(catalog.icons.map(icon => [icon.exportName, icon]));
  const slugs = new Set();
  for (const icon of catalog.icons) {
    const { exportName, aliasOf, mdi } = icon;
    const slug = iconSlug(exportName);
    if (slugs.has(slug)) errors.push(`Duplicate export or file name: ${exportName}`);
    slugs.add(slug);
    if (aliasOf && !byName.get(aliasOf)?.path) errors.push(`Invalid shared-path reference: ${exportName} -> ${aliasOf}`);
    if (mdi && typeof upstreamPath(mdi) !== 'string') errors.push(`Unknown MDI icon: ${exportName} -> ${mdi}`);
    if (release && icon.reviewed !== true) errors.push(`Release blocked: ${exportName} needs naming and source review.`);
  }
  for (const [action, name] of Object.entries(actions)) {
    if (!byName.has(name)) errors.push(`Unknown action target: ${action} -> ${name}`);
  }
  return errors;
}
