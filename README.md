<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-inline-white.png">
  <img src=".github/assets/logo-inline-blue.png" alt="KmerHosting" height="56">
</picture>

# KmerHosting website

**The public site of KmerHosting, rendered with SolidJS and served by Rust.**

[![CI](https://github.com/KmerHosting/website-rust/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KmerHosting/website-rust/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![Rust 1.85+](https://img.shields.io/badge/rust-1.85%2B-orange.svg?logo=rust)](https://www.rust-lang.org)
[![SolidJS 1.9](https://img.shields.io/badge/SolidJS-1.9-2c4f7c.svg?logo=solid&logoColor=white)](https://www.solidjs.com)
[![Ubuntu 24.04](https://img.shields.io/badge/CI-Ubuntu%2024.04-e95420.svg?logo=ubuntu&logoColor=white)](.github/workflows/ci.yml)

[Live](https://kmerhosting.com) · [Development](docs/DEVELOPMENT.md) · [Porting notes](PORTING.md) · [Test deployment](DEPLOY-TEST.md)

</div>

---

Home, products, pricing, help, legal and partner pages, rendered to full HTML at build time in
25 languages and served by a small axum server that also answers the API routes, the sitemap,
`robots.txt` and `llms.txt`. Same URLs, same HTML and same behaviour as the Next.js site.

## Highlights

- **Static first.** About 1,350 prerendered pages, with small SolidJS islands where the page is interactive.
- **Live prices** from the public dashboard catalog, read by the Rust server every 10 minutes.
- **Maintenance switch** from the admin console, answered with a real 503.
- **Carbon Design System**, all prices in USD.
- **Checked.** Carbon, catalog, i18n and island audits, typecheck, build, clippy and smoke tests.

## Quick start

```sh
cd web && bun install --frozen-lockfile && bun run build    # writes web/dist
cd ../server && cargo run --release                         # http://0.0.0.0:5555
```

## Deploy

`deploy/` holds `kmerhosting.com.service` and the auto-deploy script.
[DEPLOY-TEST.md](DEPLOY-TEST.md) runs a copy on `website-test.kmerhosting.com`.
[DEPLOY-PROD.md](DEPLOY-PROD.md) is the step-by-step switch of production to this version, with rollback.

## License

[GNU Affero General Public License v3.0](LICENSE).
