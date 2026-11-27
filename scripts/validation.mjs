import { projectArtworkLicense, sourceLicense } from '../apps/catalog/src/library.mjs';

export function validateCatalog(catalog, { release = false } = {}) {
  const errors = [];
  if (catalog.schemaVersion !== 2 || !Array.isArray(catalog.icons) || !catalog.icons.length) return ['Invalid or empty catalog.'];
  const names = new Set();
  const byName = new Map(catalog.icons.map(icon => [icon.exportName, icon]));
  for (const icon of catalog.icons) {
    const { exportName } = icon;
    for (const name of [exportName, ...(icon.exportAliases ?? [])]) {
      if (!/^scmdi[A-Z][A-Za-z0-9]*$/.test(name)) errors.push(`Invalid export name: ${name}`);
      if (names.has(name)) errors.push(`Duplicate export name: ${name}`);
      names.add(name);
    }
    if (typeof icon.path !== 'string' || !/^[Mm]/.test(icon.path) || /[^MmZzLlHhVvCcSsQqTtAaEe0-9+.,\s-]/.test(icon.path)) errors.push(`Invalid path data: ${exportName}`);
    if (!['draft', 'confirmed'].includes(icon.naming?.status)) errors.push(`Invalid naming status: ${exportName}`);
    if (!['unreviewed', 'original', 'mdi-alias', 'mdi-derived', 'game-derived'].includes(icon.source?.kind)) errors.push(`Invalid source kind: ${exportName}`);
    if (icon.source?.kind === 'mdi-alias' && (!icon.source.mdiName || !icon.source.version || icon.source.modified !== false)) errors.push(`Incomplete MDI alias source: ${exportName}`);
    const incompleteDerivative = icon.source?.kind === 'mdi-derived' && (!icon.source.mdiName || !icon.source.changes || icon.source.modified !== true);
    if (icon.source?.kind === 'mdi-derived' && (icon.source.modified !== true || (icon.source.reviewed && incompleteDerivative))) errors.push(`Incomplete MDI derivative source: ${exportName}`);
    const incompleteGameReference = icon.source?.kind === 'game-derived' && (!icon.source.reference || !icon.source.changes || icon.source.modified !== true);
    if (incompleteGameReference) errors.push(`Incomplete game-derived source: ${exportName}`);
    const additionalSources = Array.isArray(icon.source?.additionalSources) ? icon.source.additionalSources : [];
    const invalidAdditionalSources = icon.source?.additionalSources !== undefined && !Array.isArray(icon.source.additionalSources);
    if (invalidAdditionalSources) errors.push(`Invalid additional sources: ${exportName}`);
    const invalidAdditional = source => !source || source.kind !== 'mdi-derived' || !source.mdiName || source.modified !== true;
    for (const source of additionalSources) {
      if (invalidAdditional(source) || (source.reviewed && !source.changes)) errors.push(`Incomplete additional source: ${exportName}`);
    }
    const pendingAdditionalSource = invalidAdditionalSources || additionalSources.some(source => invalidAdditional(source) || !source.reviewed || source.license !== projectArtworkLicense || !source.changes);
    if (release) {
      const pending = [
        icon.naming.status !== 'confirmed' && 'confirmed naming',
        (icon.source.kind === 'unreviewed' || !icon.source.reviewed || incompleteDerivative || incompleteGameReference) && 'source review',
        sourceLicense(icon.source) !== projectArtworkLicense && 'Apache-2.0 licensing',
        pendingAdditionalSource && 'reviewed and licensed upstream components',
      ].filter(Boolean);
      if (pending.length) errors.push(`Release blocked: ${exportName} needs ${pending.join(', ')}.`);
    }
    if (icon.aliasOf) {
      const target = byName.get(icon.aliasOf);
      if (!target || icon.aliasOf === exportName || target.path !== icon.path) errors.push(`Invalid shared-path reference: ${exportName}`);
    }
  }
  return errors;
}
