import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../icons/catalog.json' with { type: 'json' };
import actions from '../icons/actions.json' with { type: 'json' };
import { filterIcons, parseSourceFilter, resolveIcons, sourceFilters, sourceGroups, svgMarkup } from '../apps/catalog/src/library.mjs';
import { artworkNotice } from '../scripts/catalog.mjs';
import { upstreamPath, validateCatalog } from '../scripts/validation.mjs';

const icons = resolveIcons(catalog.icons, actions);
const brake = icons.find(icon => icon.exportName === 'scmdiBrake');
const fixture = { exportName: 'scmdiFixture', label: { en: 'Example', zh: '示例' }, path: 'M0 0H24V24H0Z', source: 'original' };
const sample = (...icons) => ({ schemaVersion: 3, icons });

test('search resolves SC semantics, Chinese labels, upstream MDI names, and action IDs', () => {
  for (const query of [brake.exportName, 'scmdiSpaceBrake', 'space brake', '太空刹车', '太空制动', brake.label.zh, 'mdiCarBrakeAlert', 'spaceship_movement.v_space_brake']) {
    assert.ok(filterIcons(icons, { query }).includes(brake), query);
  }
  assert.equal(filterIcons(icons, { query: brake.exportName })[0], brake);
});

test('door states use the original MDI sliding door paths', () => {
  for (const [name, mdi] of [
    ['scmdiDoorOpen', 'door-sliding-open'],
    ['scmdiDoorClosed', 'door-sliding'],
  ]) {
    const icon = icons.find(icon => icon.exportName === name);
    assert.equal(icon.source, 'mdi-original');
    assert.equal(icon.mdi, mdi);
    assert.equal(icon.path, upstreamPath(mdi));
  }
});

test('coupling and shield states use distinct artwork and retain the IFCS action', () => {
  const action = 'spaceship_movement.v_ifcs_toggle_vector_decoupling';
  assert.equal(actions[action], 'scmdiCoupling');
  for (const name of ['scmdiCoupling', 'scmdiShieldBubble', 'scmdiShieldFrontBack']) {
    const on = icons.find(icon => icon.exportName === name);
    const off = icons.find(icon => icon.exportName === name + 'Off');
    assert.notEqual(on.path, off.path);
    assert.deepEqual(off.actions, []);
  }
});

test('couple and decouple resolve to the correct flight states by name', () => {
  for (const [query, target] of [
    ['scmdiCouple', 'scmdiCoupling'],
    ['scmdiDecouple', 'scmdiCouplingOff'],
  ]) {
    const [alias] = filterIcons(icons, { query });
    assert.equal(alias.exportName, query);
    assert.equal(alias.aliasOf, target);
    assert.equal(alias.path, icons.find(icon => icon.exportName === target).path);
    assert.deepEqual(alias.actions, []);
  }
});

test('quadrant aliases reuse shield artwork without inheriting power actions', () => {
  const matches = filterIcons(icons, { query: '四面盾' });
  for (const suffix of ['', 'Off']) {
    const alias = matches.find(icon => icon.exportName === 'scmdiShieldQuadrant' + suffix);
    const target = icons.find(icon => icon.exportName === 'scmdiShields' + suffix);
    assert.equal(alias.aliasOf, target.exportName);
    assert.equal(alias.path, target.path);
    assert.deepEqual(alias.actions, []);
  }
});

test('telemetry warning codes find the corresponding icons', () => {
  for (const [query, name] of [
    ['PWR', 'scmdiPowerPlantAlert'],
    ['WPN', 'scmdiWeaponsAlert'],
    ['THR', 'scmdiThrustersAlert'],
    ['SHLD', 'scmdiShieldsAlert'],
    ['COOL', 'scmdiCoolerAlert'],
    ['QDRV', 'scmdiQuantumDriveAlert'],
    ['RADR', 'scmdiRadarAlert'],
    ['PROX', 'scmdiProximityAlert'],
    ['HIT', 'scmdiProjectileHitAlert'],
    ['MISL', 'scmdiMissileAlert'],
  ]) {
    // THR and COOL also match the names of the standard system icons.
    const alerts = filterIcons(icons, { query }).filter(icon => icon.exportName.endsWith('Alert'));
    assert.deepEqual(alerts.map(icon => icon.exportName), [name], query);
  }
});

test('search supports multiple terms and one-character spelling mistakes', () => {
  assert.ok(filterIcons(icons, { query: 'brak' }).includes(brake));
  assert.ok(filterIcons(icons, { query: 'space brake' }).includes(brake));
  assert.equal(filterIcons(icons, { query: 'a-term-that-is-certainly-absent-999' }).length, 0);
});

test('URL filters use catalog source names and ignore obsolete or unknown values', () => {
  assert.deepEqual(new Set(sourceFilters), new Set(['all', ...icons.map(icon => icon.source)]));
  for (const source of sourceFilters) assert.equal(parseSourceFilter(source), source);
  for (const value of [null, '', 'mdi-alias', 'mdi-derived', 'game', 'unknown']) {
    assert.equal(parseSourceFilter(value), 'all');
  }
});

test('source filters include mixed artwork in both groups without duplicating results', () => {
  const manned = icons.find(icon => icon.exportName === 'scmdiTurretManned');
  const original = filterIcons(icons, { source: 'original' });
  const mdiOriginal = filterIcons(icons, { source: 'mdi-original' });
  const mdiModified = filterIcons(icons, { source: 'mdi-modified' });
  const game = filterIcons(icons, { source: 'game-inspired' });
  assert.equal(original.length, 51);
  assert.equal(mdiOriginal.length, 8);
  assert.equal(mdiModified.length, 34);
  assert.equal(game.length, 104);
  assert.ok(mdiOriginal.every(icon => icon.source === 'mdi-original'));
  assert.ok(mdiModified.some(icon => icon.source === 'mdi-modified'));
  assert.ok(mdiModified.includes(manned));
  assert.ok(!mdiOriginal.includes(manned));
  assert.ok(game.includes(manned));
  assert.ok(!original.includes(manned));
  assert.equal(new Set(mdiModified.map(icon => icon.exportName)).size, mdiModified.length);
  assert.deepEqual(filterIcons(icons, { query: 'mdiAccount', source: 'mdi-modified' }), [manned]);
  assert.equal(filterIcons(icons, { query: 'mdiAccount', source: 'mdi-original' }).length, 0);
  assert.deepEqual(filterIcons(icons, { query: 'mdiAccount', source: 'game-inspired' }), [manned]);
  assert.equal(filterIcons(icons, { query: 'mdiAccount', source: 'original' }).length, 0);
  const mixed = icons.filter(icon => icon.source === 'game-inspired' && icon.mdi);
  assert.deepEqual(new Set(game.filter(icon => mdiModified.includes(icon))), new Set(mixed));
  assert.deepEqual(sourceGroups(manned), ['game-inspired', 'mdi-modified']);
});

test('all action IDs resolve and the retained search synonyms are usable', () => {
  assert.equal(Object.keys(actions).length, 146);
  for (const [id, name] of Object.entries(actions)) {
    assert.ok(icons.find(icon => icon.exportName === name)?.actions.includes(id), id);
  }
  for (const [query, name] of [['scmdiSpaceship', 'scmdiShip'], ['point defense cannon', 'scmdiTurretAuto'], ['弹道伤害', 'scmdiDamagePhysical']]) {
    assert.ok(filterIcons(icons, { query }).some(icon => icon.exportName === name), query);
  }
});

test('shared paths resolve in either order with independent labels, actions and review', () => {
  const alias = { exportName: 'scmdiAlias', label: { en: 'Alias', zh: '别名' }, aliasOf: fixture.exportName };
  const target = { ...fixture, source: 'game-inspired', mdi: 'account', reviewed: true };
  const data = sample(alias, target);
  assert.deepEqual(validateCatalog(data), []);
  assert.match(validateCatalog(data, { release: true })[0], /scmdiAlias/);
  const [resolved] = resolveIcons(data.icons, { action: target.exportName });
  assert.equal(resolved.path, target.path);
  assert.equal(resolved.mdi, target.mdi);
  assert.equal(resolved.source, target.source);
  assert.equal(resolved.label, alias.label);
  assert.deepEqual(resolved.actions, []);
  assert.equal(alias.path, undefined);
  for (const invalid of [{ path: target.path }, { source: 'original' }, { mdi: 'account' }, { aliasOf: 'scmdiMissing' }, { aliasOf: alias.exportName }]) {
    assert.ok(validateCatalog(sample({ ...alias, ...invalid }, target)).length);
  }
  assert.ok(validateCatalog(sample(alias, { ...alias, exportName: target.exportName, aliasOf: alias.exportName })).length);
});

test('schema rejects stale fields, incomplete metadata, invalid paths and dangling actions', () => {
  for (const invalid of [{ changes: 'old' }, { designSources: [] }, { naming: {} }, { actions: [] },
    { label: { zh: '示例' } }, { exportName: 'bad' }, { path: 'M0" onload="x' }, { tags: [] },
    { tags: ['duplicate', 'duplicate'] }, { reviewed: 'true' }, { source: 'game-derived' }]) {
    assert.ok(validateCatalog(sample({ ...fixture, ...invalid })).length, JSON.stringify(invalid));
  }
  assert.ok(validateCatalog({ ...sample(fixture), packageName: 'old' }).length);
  assert.ok(validateCatalog(sample(fixture, fixture)).length);
  for (const invalid of [{ action: 'scmdiMissing' }, { '': fixture.exportName }, { id: 123 }]) {
    assert.ok(validateCatalog(sample(fixture), { actions: invalid }).length);
  }
});

test('release requires an explicit combined review for every source', () => {
  assert.deepEqual(validateCatalog(catalog, { actions, release: true }), []);
  for (const fields of [{}, { source: 'game-inspired' }, { source: 'mdi-original', mdi: 'eye' },
    { source: 'mdi-modified', mdi: 'eye' }, { source: 'game-inspired', mdi: 'shield' }]) {
    const icon = { ...fixture, ...fields };
    assert.deepEqual(validateCatalog(sample(icon)), []);
    assert.match(validateCatalog(sample(icon), { release: true })[0], /^Release blocked/);
    assert.match(validateCatalog(sample({ ...icon, reviewed: false }), { release: true })[0], /^Release blocked/);
    assert.deepEqual(validateCatalog(sample({ ...icon, reviewed: true }), { release: true }), []);
  }
});

test('review cannot bypass MDI identification and upstream lookup', () => {
  for (const invalid of [{ mdi: 'eye' }, { source: 'mdi-modified' }, { source: 'mdi-original' },
    { source: 'mdi-original', mdi: 'nonexistent-upstream-icon' }, { source: 'game-inspired', mdi: 'mdiAccount' }]) {
    assert.ok(validateCatalog(sample({ ...fixture, ...invalid, reviewed: true }), { release: true }).length);
  }
});

test('build notices distinguish original, modified and mixed artwork and link upstream', () => {
  assert.match(artworkNotice(brake), /Original MDI car-brake-alert/);
  assert.match(artworkNotice(icons.find(i => i.exportName === 'scmdiLights')), /reserialized/);
  for (const icon of icons.filter(i => i.mdi)) {
    const notice = artworkNotice(icon);
    assert.ok(notice.includes('https://pictogrammers.com/library/mdi/icon/' + icon.mdi + '/'));
    if (icon.source !== 'mdi-original') assert.ok(notice.includes('modified artwork from MDI ' + icon.mdi));
    if (icon.source === 'game-inspired') assert.match(notice, /Game-inspired artwork/);
  }
});

test('SVG export has the MDI coordinate system and escapes attributes', () => {
  assert.match(svgMarkup(brake.path), /viewBox="0 0 24 24"/);
  assert.match(svgMarkup('M0 0" onload="alert(1)'), /&quot;/);
  assert.doesNotMatch(svgMarkup('M0 0" onload="alert(1)'), /d="M0 0" onload=/);
});
