# SCMDI path package

Star Citizen SVG icon paths compatible with `@mdi/react`.

Install the path package with `@mdi/react` for React usage.

```sh
npm install @grakepch/scmdi @mdi/react
```

```tsx
import Icon from '@mdi/react';
import { scmdiShip } from '@grakepch/scmdi';

<Icon path={scmdiShip} size={1} />;
```

The root entry exports SVG path strings with no runtime dependencies. ESM, CommonJS and TypeScript declarations are included. Paths use a `0 0 24 24` viewBox.

The ESM and CommonJS files include source links for MDI artwork and modification notices next to the relevant path exports. The website catalog provides full icon details.

## License

You can use SCMDI’s code, original artwork, and its own modifications under Apache-2.0. See `LICENSE` for the terms and `THIRD_PARTY_NOTICES.md` and the path export comments for source credits and modification notes. Third-party names and trademarks belong to their respective owners.

SCMDI is an independent community project and is not affiliated with or endorsed by Cloud Imperium, Google or Pictogrammers.
