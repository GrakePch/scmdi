import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { strToU8, zipSync } from 'fflate';
import pkg from '../packages/js/package.json' with { type: 'json' };
import { loadIcons, artworkNotice } from './catalog.mjs';

const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8');
const icons = loadIcons({ release: true });

const manifest = {
  format: 1, id: 'scmdi', kind: 'icons', version: pkg.version,
  name: 'Star Citizen Material Design Icons', license: 'Apache 2.0',
  author: 'GrakePCH',
  description: 'A Star Citizen extension to Material Design Icons, including components, targeting, power management and more. https://scmdi.grakepch.com',
};
const files = { 'vmfd.json': strToU8(JSON.stringify(manifest, null, 2)) };
const notices = [await read('LICENSE'), await read('THIRD_PARTY_NOTICES.md'), 'SCMDI icon sources'];
// Archive order drives the Share preview (first row) and Marketplace grid (all four rows).
const previewOrder = [
  'power-plant', 'weapons', 'shields', 'ship-decoy',
  'quantum-travel', 'landing-gear-down', 'vtol', 'turret-remote',

  'power-plant-power-up', 'weapons-power-down', 'shields-power-up', 'thrusters-power-down',
  'cooler-power-up', 'signal-cross-section', 'signal-infrared', 'signal-electromagnetic',

  'target-under-reticle', 'target-cycle-in-view-forward', 'target-cycle-pinned-back', 'target-cycle-attacker-forward',
  'target-cycle-hostile-back', 'target-cycle-friendly-forward', 'target-cycle-all-reset', 'target-cycle-subitem-forward',

  'damage-energy', 'damage-distortion', 'damage-deflection-physical', 'damage-deflection-energy',
  'damage-deflection-distortion', 'damage-resistance-physical', 'damage-resistance-energy', 'damage-resistance-distortion',
];
const remaining = new Map(icons.map(icon => [icon.name, icon]));
const preview = previewOrder.map(name => {
  const icon = remaining.get(name);
  if (!icon) throw new Error('Missing or duplicate VerseMFD preview icon: ' + name);
  remaining.delete(name);
  return icon;
});
for (const icon of [...preview, ...remaining.values()]) {
  const { name, path } = icon;
  const file = 'icons/scmdi/' + name + '.svg';
  if (!/^[a-z0-9-]{1,64}$/.test(name) || files[file]) throw new Error('Invalid or duplicate icon: ' + name);
  files[file] = strToU8('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="' + path + '"/></svg>');
  notices.push(name + '.svg\n' + artworkNotice(icon));
}
files['icons/scmdi/LICENSE'] = strToU8(notices.join('\n\n'));
const dist = new URL('../dist/', import.meta.url);
await mkdir(dist, { recursive: true });
await writeFile(new URL('scmdi.vmfd', dist), zipSync(files, { mtime: new Date(2000, 0, 1) }));
console.log('Built dist/scmdi.vmfd with ' + icons.length + ' icons.');
