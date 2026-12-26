# SCMDI

English · [简体中文](README.zh-CN.md) · [npm package](https://www.npmjs.com/package/@grakepch/scmdi)

Star Citizen Material Design Icons (SCMDI) is a collection of SVG icon paths for Star Citizen controls and actions. Use the paths with `@mdi/react` or render them directly in an SVG with a `0 0 24 24` viewBox.

## Use an icon

For React, install the path package and renderer together.

```sh
npm install @grakepch/scmdi @mdi/react
```

```tsx
import Icon from '@mdi/react';
import { scmdiShip } from '@grakepch/scmdi';

<Icon path={scmdiShip} size={1} />;
```

`@grakepch/scmdi` exports SVG path strings as named ESM and CommonJS exports, includes TypeScript declarations, and has no runtime dependencies. Each path export carries its applicable attribution and modification notices.

## Browse the catalog

- Search by English or Chinese name, purpose, or in-game action ID.
- Filter by source to find original designs, unchanged Material Design Icons (MDI), MDI adaptations, or game-inspired artwork. An icon can match more than one source.
- Choose from three grid sizes. The smallest shows just the icons.
- Set the preview color and size, copy a React example, SVG path, or SVG markup, or download an SVG or transparent PNG. PNG exports use the preview dimensions and color.
- Switch between English and Chinese or light and dark themes. Select an icon to open its details in a desktop panel or a mobile dialog.

## Local development

Use Node.js 22.12 or later and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The default is `http://127.0.0.1:4186`. The catalog uses React, TypeScript, Vite, and Material Web, with Google Sans and Noto Sans SC for the interface and Fira Code for code samples.

```sh
npm run check
npm test
npm run check:release
npm run build
```

The catalog app lives in `apps/catalog/` and the npm package in `packages/js/`. Edit [icons/catalog.json](icons/catalog.json) for artwork and labels and [icons/actions.json](icons/actions.json) for game action IDs. Each action maps to an `exportName`. The [catalog schema](icons/catalog.schema.json) and [action schema](icons/actions.schema.json) are checked by `npm run check`.

Set `reviewed: true` only after confirming both the export name and all artwork sources. Clear it when either changes. `npm run check:release` checks every entry, including aliases. When renaming an export, update any `aliasOf` references in `icons/catalog.json` and matching values in `icons/actions.json`.

## Publishing a release

The [release workflow](.github/workflows/publish-npm.yml) runs when a stable GitHub Release is published. Use a tag matching `packages/js/package.json`, such as `v0.1.2`. Pushes, tags alone, drafts, and pre-releases do not publish to npm.

The workflow checks the tagged code, attaches `scmdi.vmfd` to the Release, then publishes the checked tarball through [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/). Configure GitHub Actions for `GrakePch/scmdi` and `publish-npm.yml` in the npm package settings. Leave the environment blank and allow direct `npm publish`.

## License and attribution

You can use SCMDI’s code, original artwork, and its own modifications under [Apache-2.0](LICENSE). Open an icon in the [catalog](https://scmdi.grakepch.com) to see its sources and modification notes. Third-party materials, dependencies, and fonts retain their own licenses. See the [third-party notices](THIRD_PARTY_NOTICES.md).

SCMDI is an independent community project, unaffiliated with and without endorsement from Cloud Imperium, Google, or Pictogrammers. Third-party names and trademarks belong to their respective owners.
