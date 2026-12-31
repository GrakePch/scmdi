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

## Flutter

The [Flutter package](packages/flutter) provides the same icons as static
`IconData` constants. Use `const Icon(Scmdi.ship)` after importing
`package:scmdi/scmdi.dart`. The package includes its font.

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

### Update the Flutter package

After changing icons, notices or the npm version, regenerate the checked-in
Flutter package from the repository root. This separate build uses Python 3.10+
and FontTools. Set `PYTHON` to select an interpreter.

```sh
python -m pip install -r scripts/requirements-flutter.txt
npm run build:flutter
npm run check:flutter
cd packages/flutter
flutter pub get
flutter analyze
flutter test
```

The generator requires reviewed icons and reads the version from
`packages/js/package.json`. Keep existing assignments in
[`icons/flutter-codepoints.json`](icons/flutter-codepoints.json). Rename the key
when renaming an export. Leave removed entries reserved. New glyphs get the next
free code point and aliases share their target glyph. The check regenerates
the package in memory and compares it with the files on disk.

## Publishing a release

Publish a stable GitHub Release with a tag matching both package versions,
such as `v0.1.4`. Include the generated Flutter files and both workflows in
the tagged commit. The [release workflow](.github/workflows/publish-npm.yml)
checks both packages, attaches `scmdi.vmfd`, publishes to npm and dispatches
the [pub.dev workflow](.github/workflows/publish-pub.yml) at the same tag.
Once both packages have been published, the latest stable Release deploys
the catalog built from the same tagged commit. The version link in the
header opens that Release. If only deployment fails, retry the
`deploy-catalog` job in the same run while the `release-catalog` artifact
is available (up to 30 days). Older releases skip deployment on retry.

Pushes to `main` only [check and build the catalog](.github/workflows/check-catalog.yml).
Tags alone, drafts and pre-releases do not start publication or deployment.
Use `npm run dev` to preview unreleased icons locally under the `dev` badge.

Configure the following once for `GrakePch/scmdi`.

- In [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/),
  use `publish-npm.yml`, leave the environment blank and allow direct `npm publish`.
- After the first manual Flutter publication, enable GitHub Actions in the
  [pub.dev package admin](https://pub.dev/packages/scmdi/admin). Set the tag
  pattern to `v{{version}}`, enable `workflow_dispatch` only and require the
  `pub.dev` environment.
- Create the GitHub environment `pub.dev` and restrict deployments to version
  tags. Keep `publish-pub.yml` on the default branch so it can be dispatched.
- Set the repository secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`
  for catalog deployment.

If npm succeeded and pub.dev failed, retry just the failed `dispatch-pub`
job in the release run. Check the linked run first if the wait timed out.
Published versions cannot be overwritten.

## License and attribution

You can use SCMDI’s code, original artwork, and its own modifications under [Apache-2.0](LICENSE). Open an icon in the [catalog](https://scmdi.grakepch.com) to see its sources and modification notes. Third-party materials, dependencies, and fonts retain their own licenses. See the [third-party notices](THIRD_PARTY_NOTICES.md).

SCMDI is an independent community project, unaffiliated with and without endorsement from Cloud Imperium, Google, or Pictogrammers. Third-party names and trademarks belong to their respective owners.
