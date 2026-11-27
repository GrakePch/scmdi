import { createHash } from 'node:crypto';
import { assertUniqueNames, overlayEdits, validateNamingEdit } from '../apps/catalog/src/library.mjs';

export function catalogRevision(icons) {
  return `rev-${createHash('sha256').update(JSON.stringify(icons)).digest('hex').slice(0, 16)}`;
}

export function applyReviewPatch(catalog, patch) {
  const baseRevision = catalogRevision(catalog.icons);
  if (!patch || patch.schemaVersion !== 1 || patch.baseRevision !== baseRevision || !Array.isArray(patch.changes)) {
    throw new Error(`审阅文件与当前图标源版本不匹配（当前版本 ${baseRevision}）。请重新导出。`);
  }
  const edits = {};
  const names = new Set(catalog.icons.map(icon => icon.exportName));
  const seen = new Set();
  for (const change of patch.changes) {
    const name = change.baseExportName;
    if (!names.has(name) || seen.has(name)) throw new Error(`图标不存在、重复或已被修改：${name}`);
    validateNamingEdit(change);
    seen.add(name);
    edits[name] = change;
  }
  const icons = overlayEdits(catalog.icons, edits);
  assertUniqueNames(icons);
  return { ...catalog, icons, revision: catalogRevision(icons) };
}
