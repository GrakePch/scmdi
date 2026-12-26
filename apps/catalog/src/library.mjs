export function iconSlug(exportName) {
  return exportName.slice(5).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function mdiUrl(name) {
  return `https://pictogrammers.com/library/mdi/icon/${name}/`;
}

// Resolve shared artwork without copying it into the catalog or inheriting another icon's actions.
export function resolveIcons(icons, actions = {}) {
  const byName = new Map(icons.map(icon => [icon.exportName, icon]));
  const byIcon = new Map();
  for (const [action, name] of Object.entries(actions)) {
    if (!byIcon.has(name)) byIcon.set(name, []);
    byIcon.get(name).push(action);
  }
  return icons.map(icon => {
    const artwork = icon.aliasOf ? byName.get(icon.aliasOf) : icon;
    if (!artwork?.path) throw new Error(`Unresolved artwork for ${icon.exportName}`);
    return {
      ...icon,
      name: iconSlug(icon.exportName),
      path: artwork.path,
      source: artwork.source,
      mdi: artwork.mdi,
      tags: icon.tags ?? [],
      actions: byIcon.get(icon.exportName) ?? [],
    };
  });
}

export function normalize(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replace(/scmdi|mdi(?=[a-z])/g, '').replace(/[\s_\-./]+/g, '');
}

function distance(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return edits;
    if (a.length >= b.length) i++;
    if (b.length >= a.length) j++;
  }
  return edits + Number(i < a.length || j < b.length);
}

export function searchScore(icon, query) {
  if (!query.trim()) return 1;
  const q = normalize(query);
  const names = [icon.exportName, icon.mdi].filter(Boolean).map(normalize);
  if (names.includes(q)) return 100;
  if (names.some(name => name.startsWith(q))) return 80;
  const fields = [...names, icon.label.en, icon.label.zh, ...icon.tags, ...icon.actions].map(normalize);
  if (fields.some(field => field.includes(q))) return 60;
  const terms = query.toLowerCase().trim().split(/\s+/).map(normalize).filter(Boolean);
  if (terms.every(term => fields.some(field => field.includes(term)))) return 40;
  if (/^[a-z]{4,}$/.test(q)) {
    const words = [icon.exportName.replace(/([a-z])([A-Z])/g, '$1 $2'), icon.label.en, ...icon.tags].join(' ').toLowerCase().split(/[^a-z]+/).filter(Boolean);
    if (words.some(word => distance(word, q) <= 1)) return 20;
  }
  return 0;
}

export const sourceFilters = /** @type {const} */ (['all', 'original', 'mdi-original', 'mdi-modified', 'game-inspired']);

export function parseSourceFilter(value) {
  return sourceFilters.find(source => source === value) ?? 'all';
}

export function sourceGroups(icon) {
  return icon.source === 'game-inspired' && icon.mdi ? [icon.source, 'mdi-modified'] : [icon.source];
}

export function filterIcons(icons, { query = '', source = 'all' } = {}) {
  return icons.filter(icon => source === 'all' || sourceGroups(icon).includes(source))
    .map(icon => ({ icon, score: searchScore(icon, query) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.icon.exportName.localeCompare(b.icon.exportName, 'en', { sensitivity: 'base' })).map(item => item.icon);
}

export function svgMarkup(path) {
  const safePath = String(path).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="${safePath}"/></svg>`;
}
