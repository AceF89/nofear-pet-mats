# NoFear Pet Mats

[View the public demo](https://acef89.github.io/nofear-pet-mats/)

The static storefront includes a product finder, 3D mat viewer and a scroll-driven retriever. The bag stays in the browser. Order inquiries and quote requests open email drafts. Payments are handled separately on the original store.

## Development

Use Node.js 24. Run `node build.mjs && node test.mjs && node gait-test.mjs && node pages.mjs`. Serve dist at the root of a local static server for development. GitHub Pages serves the generated docs directory from main. Edit source modules and assets in dist and page templates in build.mjs, then regenerate docs before committing. The project prefix is in pages.mjs.

Bundled font and Three.js licenses are included alongside their assets.
