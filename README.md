# Scalar API (Takosumi Edge Static Edition)

A self-contained OpenAPI 3.1 / 3.0 & Swagger 2.0 API reference and interactive REST client powered by [scalar/scalar](https://github.com/scalar/scalar) (`@scalar/api-reference`) and [nodeca/js-yaml](https://github.com/nodeca/js-yaml). Paste, edit, upload, or inspect OpenAPI YAML/JSON specifications completely offline in the browser.

## Features

- Full `@scalar/api-reference` interactive documentation, schema explorer, request code samples, and REST test client
- Built-in live OpenAPI YAML/JSON spec editor drawer with validation, YAML↔JSON conversion, file upload, optional URL fetch, and spec download
- Multiple Scalar visual themes and Dark/Light mode switching
- 100% static offline bundle (`withDefaultFonts: false`, `telemetry: false`, zero external CDN requests)

## Build & Deployment

This repository packages a zero-script static-only `StaticAssetBundle/1.0.0` OpenTofu module at `deploy/takoform-edge-v1/` for Takosumi / Takoserver Edge.

```bash
npm install
cp node_modules/@scalar/api-reference/dist/browser/standalone.js public/vendor/scalar-api-reference.js
npm run build
```

## Upstream Attribution & Licenses

- **Upstream API Reference**: [scalar/scalar](https://github.com/scalar/scalar) (`@scalar/api-reference` `v1.88.0`) — Copyright (c) 2023-present Scalar — Verified SPDX: `MIT`
- **YAML Parser**: [nodeca/js-yaml](https://github.com/nodeca/js-yaml) (`v5.6.0`) — Verified SPDX: `MIT`
- See [LICENSE](LICENSE) for full upstream license texts.
