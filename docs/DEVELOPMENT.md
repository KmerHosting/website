# Development guide

The details behind the [README](../README.md): architecture, configuration, scripts, CI and deployment.

## Overview

This repository holds the source of the KmerHosting public website: the home page, product pages, pricing, legal and trust pages, help and support content, and the partner and referral pages. Every page is rendered to full HTML at build time with SolidJS, in each of the 25 languages, and served by a small Rust server (axum) that also answers the API routes, the sitemap, `robots.txt` and `llms.txt`. The interface uses the Carbon Design System (Carbon's own CSS and the same markup as Carbon React), and all prices are shown in USD.

It replaces the Next.js site of [KmerHosting/website](https://github.com/KmerHosting/website) with the same URLs, the same HTML and the same behaviour. [PORTING.md](../PORTING.md) lists what moved where and the few differences.

This is a private repository. Customer accounts, ordering and billing live in the separate KmerHosting dashboard; the website links to it. Supabase stays as it was: KmerHosting/website never had a Supabase schema or Edge Functions of its own (no `supabase/` directory), and the Edge Functions the site calls (`dashboard-public-catalog`, `dashboard-platform-status`, the forms and newsletter functions) are managed outside this repository, unchanged.

## Table of contents

- [Pages and features](#pages-and-features)
- [Internationalization](#internationalization)
- [Architecture and tech stack](#architecture-and-tech-stack)
- [Requirements](#requirements)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## Pages and features

Products listed in the catalog (`web/src/lib/catalog.ts`), each with its own page under `/services/<slug>`:

- Shared hosting (DirectAdmin and cPanel), Free Hosting, and PHP, WordPress, Node.js, Python and Laravel hosting
- Reseller hosting (DirectAdmin)
- Domain registration
- Email hosting
- VPS Hosting (LXC) and VPS Hosting (KVM) (KVM is currently marked out of stock)
- Database Hosting
- Bare Metal Servers and SSL Certificates (marked coming soon)

Other pages, one module each in `web/src/pages/`:

- Home, `services`, `pricing`, `compare`, `infrastructure`, `integrations`
- Product landing pages: `shared-hosting`, `reseller-hosting`, `vps-hosting`, `email-hosting`, `domain-registration`
- Company: `about`, `careers`, `changelog`, `partners`, `affiliates`, `referral`
- Help and trust: `help`, `faq`, `support`, `security`, `sla`, `verify-invoice`, the maintenance screen
- Legal: `legal`, `terms`, `privacy`, `refund`, `cookies`, `ai-usage`, `trademark-guidelines`, `third-party-notices` (the long-form aliases such as `/privacy-policy` redirect to them)
- Machine-readable: `sitemap.xml`, `robots.txt`, web manifest, `llms.txt` and `llms-full.txt`
- API routes: `GET /api/health` (health check), `GET /api/v1` and `GET /api/v1/catalog/offers` (public catalog)

Behaviors worth knowing:

- Prices come from a static catalog and are refreshed from the live public dashboard catalog: when the pages are rendered, then every 10 minutes by the Rust server.
- A maintenance switch, controlled from the administrator console, makes the site answer with a real 503 maintenance screen.
- A language suggestion, from the visitor's country (Cloudflare `CF-IPCountry`), until they pick a language or close it.
- Referral links (`?ref=CODE&sub=name`) are remembered for 60 days in the `kh_ref` and `kh_ref_sub` cookies.
- Cloudflare Turnstile protects the partner and affiliate application forms.

## Internationalization

Supported locales (26): `en`, `fr`, `es`, `pt`, `de`, `zh-Hans`, `zh-Hant`, `ar`, `hi`, `bn`, `id`, `ja`, `ru`, `it`, `ko`, `tr`, `vi`, `ur`, `nl`, `pl`, `fa`, `ta`, `te`, `mr`, `gu`, `pa`. Arabic (`ar`), Persian (`fa`) and Urdu (`ur`) are right-to-left; pages in these languages carry `dir="rtl"`.

Locale resolution (`server/src/locale.rs`, a port of `proxy.ts`): a locale prefix in the URL (`/fr/pricing`), otherwise the `kh_locale` cookie, then the browser `Accept-Language`, falling back to English. Unprefixed URLs show the page in that language; a visitor whose browser asks for another language is sent from `/` to that language's home page, while requests without `Accept-Language` (search engine crawlers) stay on the English home page, the canonical and `x-default` address. The locale list, `normalizeLocale` and `isRtl` come from the shared `@kmerhosting/i18n` package (tagged release of the KmerHosting/i18n repo, see `web/package.json`); the server has a Rust copy of `normalizeLocale` and `resolveLocale`, tested against the same cases.

How text is translated (unchanged from the Next.js site):

- `web/messages/<locale>.json` holds the messages, one file per locale.
- Page copy is written in English in `web/src/lib/*.ts` modules. Per-locale overlays in `web/src/lib/i18n/*.json` replace only the listed paths (for example `"hero.items[0].title": "..."`); `web/src/lib/i18n-overlay.ts` clones the English object and applies the overlay, so anything missing falls back to English.
- Catalog texts are written in English in `web/src/lib/catalog.ts`. `web/src/lib/catalog-i18n.ts` maps each English string to its translation using `web/src/lib/i18n/catalog-fr.json` and `web/src/lib/i18n/catalog/<locale>.json`, plus patterns for numeric variants such as "25 GB NVMe SSD storage".
- Several pages (partners, affiliates, referral, trust pages) are written in English and French only; other locales show English until translated.

What stays in English in every language: technical terms such as snapshot, SSH, root, IPv4, DNS, CPU, RAM, LXC, VPS and cPanel, and product and brand names. Do not translate them in overlays.

To add or change a string:

1. Edit the English text in the relevant `web/src/lib/*.ts` module (or `web/src/lib/catalog.ts` for catalog text).
2. Add the translation to the matching overlay in `web/src/lib/i18n/` (or `web/messages/<locale>.json`) for each locale you can write.
3. Run `bun run test:i18n` and `bun run audit:catalog` in `web/`.

## Architecture and tech stack

Two parts, built separately and joined by a directory of files:

- `web/`: SolidJS and TypeScript, built with Vite and Bun. `bun run build` makes the browser bundle, then renders every page in every language to static HTML with Solid's server renderer (`web/scripts/prerender.ts`), into `web/dist/`:
  - `web/dist/_pages/<locale>/<path>.html`: 54 pages × 25 languages, plus the 404, 500 and maintenance screens;
  - `web/dist/_pages/_data/`: `sitemap.xml`, `llms.txt`, `llms-full.txt`, `catalog-offers.json`, `language-suggestion.json`;
  - `web/dist/_assets/` (hashed bundles) and the files of `web/public/`.
  The interactive parts (header menus, domain search, pricing switchers, forms, newsletter, invoice verification, FAQ search, downloads dialog...) are Solid islands: rendered into the page at build time and hydrated in the browser. Simple behaviours (accordions, copy buttons, tooltips, the maintenance clock) are small scripts in `web/src/behaviors/`.
- `server/`: Rust (edition 2024) with axum and tokio. It reads `web/dist/` and does what `proxy.ts`, `next.config.mjs` and the `app/api` routes did: locale prefixes and resolution, redirects, security headers, the maintenance switch, referral cookies, the language suggestion, the API and metadata routes, static files and compression.

Carbon: `@carbon/styles` supplies the CSS, and `web/src/carbon/` holds Solid versions of the Carbon React components the site uses, with the same markup and classes; see `docs/CARBON_FOUNDATION.md` for the Carbon rules.

Data sources:

- Static catalog: `web/src/lib/catalog.ts` is the base for products and prices.
- Live catalog: `web/src/lib/live-catalog.ts` fetches the public dashboard catalog (a Supabase Edge Function) when the pages are rendered. Live prices replace static ones only when they are finite, positive and for a known plan; on any failure the static catalog is used unchanged. The Rust server (`server/src/live.rs`) reads the same catalog every 10 minutes and keeps the last good answer:
  - Availability: the renderer writes the pages for each combination of Free Hosting and Free VPS open or closed (both open is the base set; the others hold only the files that differ, under `_pages/_status/<set>/`), and the server serves the set that matches the catalog.
  - Prices: `GET /api/live-catalog` lists every live price by key. Each plan carries its key (`liveKey`), and the pricing islands and the compare page show a price that changed since the build (`web/src/lib/live-prices.ts`, `web/src/behaviors/live-prices.ts`). The structured data and `llms.txt` keep the prices of the build until the next one; `pagesCurrent` in `/api/live-catalog` says whether they are still the live ones.
- Platform status: the server reads the dashboard platform status (also a Supabase Edge Function) to drive the maintenance screen, keeps the answer 90 seconds and refreshes it in the background. The dashboard and the VPS portal read the same copy at `/api/platform-status`. If it cannot be read, the site stays open.
- In the browser: the application forms, product waitlist, newsletter and promo banner call Supabase Edge Functions at `NEXT_PUBLIC_SUPABASE_URL`, all from `web/src/api.ts`.

## Requirements

- Rust (stable, with edition 2024 support)
- Bun 1.4.0 or newer (see `engines` in `web/package.json`)
- Network access to install packages. No database is needed locally.

## Getting started

```bash
git clone https://github.com/KmerHosting/website.git
cd website
cd web && bun install && bun run build && cd ..
cd server && WEB_DIST=../web/dist cargo run
```

The server starts on http://localhost:5555. `WEB_DIST` defaults to `web/dist`, which is right when the server starts from the repository root. For an offline build with the static prices, use `KH_LIVE_CATALOG=0 bun run build`. To render the pages again without rebuilding the bundle, run `bun run render` (after one `bun run build`); any change to the source needs `bun run build`.

For a production binary:

```bash
cd server && cargo build --release
WEB_DIST=web/dist PORT=5555 server/target/release/kmerhosting-website
```

## Configuration

All variables are optional; the site runs with defaults. `.env.example` lists them with placeholder values. Never commit values.

| Variable | Read by | Purpose |
| --- | --- | --- |
| `HOST` | server | Address to listen on (default `0.0.0.0`; production `127.0.0.1`). |
| `PORT` | server | Port (default `5555`). |
| `WEB_DIST` | server, renderer | The build of `web/` (default `web/dist`). |
| `PLATFORM_STATUS_URL` | server | Overrides the platform status endpoint (local tests of maintenance mode); `off` never asks. |
| `LIVE_CATALOG_URL` | server | Overrides the live catalog read every 10 minutes; `off` never asks (the pages keep what the build rendered). |
| `RUST_LOG` | server | Log filter (default `info`). |
| `NEXT_PUBLIC_SUPABASE_URL` | web build | Base URL of the Supabase project used by the browser for the application forms, product waitlist and promo banner. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | web build | Public Cloudflare Turnstile site key for the application forms. |
| `KH_LIVE_CATALOG` | renderer | `0` renders with the static prices (offline builds, CI). |

The `NEXT_PUBLIC_` names are kept from the Next.js site so existing settings carry over; Vite reads them from the environment or `web/.env.local`.

## Scripts

In `web/`:

| Command | What it does |
| --- | --- |
| `bun run build` | Browser bundle, renderer, then every page in every language (`web/scripts/build.ts`). |
| `bun run render` | Render the pages again with the current renderer and a fresh read of the live catalog. |
| `bun run typecheck` | Run `tsc --noEmit`. |
| `bun run audit:carbon` | Source guardrails for Carbon usage (`web/scripts/audit-carbon.ts`). |
| `bun run audit:catalog` | Check catalog consistency, for example pricing categories and coming-soon items. |
| `bun run test:i18n` | Check that public pages have translations for every supported locale. |
| `bun run test:live-catalog` | Check that live catalog values are applied only when valid, and the live price keys. |
| `bun run test:islands` | Check that every island is registered for hydration and never loaded in the browser bundle by mistake. |
| `bun run check:live-catalog` | Fetch the live catalog and check that it parses (needs the network). |
| `bun run check` | All of the above that run offline, then the build. |

In `server/`: `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D warnings`, `cargo test`, `cargo build --release`.

## Testing and CI

Workflows in `.github/workflows`, all on `ubuntu-24.04` except the deployment:

- `ci.yml` runs on pull requests and on pushes to `main`.
  - `conventional-title` (pull requests): the title must follow Conventional Commits, for example `feat: add service catalog`. Allowed types: feat, fix, perf, refactor, docs, style, test, build, ci, chore, revert.
  - `server`: `cargo fmt --check`, Clippy with warnings as errors, `cargo test` (unit tests and HTTP tests against a fake build in `server/tests/http.rs`) and the release build.
  - `server-audit`: `cargo audit` against the RustSec advisory database.
  - `web`: `bun install --frozen-lockfile`, then `audit:carbon`, `audit:catalog`, `test:i18n`, `test:live-catalog`, `test:islands`, `typecheck` and the build with static prices.
  - `e2e`: builds both parts, starts the server and runs the checks of `.github/local-smoke-checks.txt` against it.
  - `live-catalog`: fetches the live catalog. It needs the network and never fails CI.
- `release.yml` (after CI succeeds on `main`): release-please opens and merges the release pull request, updates `CHANGELOG.md` and the versions, and tags the release.
- `deploy.yml` deploys a tagged release to production, checks that it is the current `main` commit, waits for `/api/health`, and checks the English home page. It runs by hand for now (see Deployment).
- `smoke.yml` runs light live checks with curl after each CI run on `main`, every 6 hours, and on demand. The checks are listed in `.github/smoke-checks.txt` and run by `.github/scripts/smoke.sh`.

## Deployment

Production runs the Rust server as the systemd service `kmerhosting.com.service` on port 5555, as the Next.js site did. The files are in `deploy/`:

- `deploy/kmerhosting.com-deploy` (installed as `/usr/local/sbin/kmerhosting.com-deploy`) starts `kmerhosting.com-auto-deploy.service`, which runs `deploy/auto-deploy.sh`: it builds the commit checked out in `/opt/kmerhosting.com` into its own release directory under `/var/lib/kmerhosting.com/releases/`, switches `/var/lib/kmerhosting.com/current` to it, restarts the server and writes `/var/lib/kmerhosting.com/deployed-sha` once `/api/health` answers. The running site keeps serving the previous release while a new one builds.

`deploy.yml` drives this over SSH, as before. It no longer runs on every published release: switching production from the Next.js site is the owner's call, after which the `release: published` trigger can be added back.

A test copy runs next to production on `website-test.kmerhosting.com`: see [DEPLOY-TEST.md](../DEPLOY-TEST.md).

To verify a deployment:

- `GET https://kmerhosting.com/api/health` answers successfully.
- `https://kmerhosting.com/en` renders the home page.
- The latest `Smoke` workflow run on `main` is green.

## Project structure

```
.
├── server/                  Rust server (axum)
│   ├── src/app.rs           Routing, redirects, maintenance, cookies, headers, API
│   ├── src/locale.rs        Locales (port of @kmerhosting/i18n and proxy.ts)
│   ├── src/platform.rs      Maintenance switch (platform status, 20 s cache)
│   ├── src/site.rs          The build: pages, data files, static files, language suggestion
│   └── tests/http.rs        HTTP tests against a fake build
├── web/                     SolidJS website
│   ├── messages/            Messages, one file per locale (unchanged)
│   ├── public/              Static assets and logos
│   ├── scripts/             Build, renderer, audits and tests
│   └── src/
│       ├── pages/           One module per page
│       ├── components/      Components and islands
│       ├── carbon/          Carbon React components, in Solid
│       ├── islands/         Island registry for hydration
│       ├── behaviors/       Small browser scripts for static Carbon markup
│       ├── lib/             Catalog, pricing, SEO and per-page copy modules
│       │   └── i18n/        Translation overlays (JSON)
│       ├── styles/          Sass (Carbon and site styles)
│       └── api.ts           The one module that calls servers from the browser
├── deploy/                  systemd units and deployment scripts
├── docs/                    Design notes (Carbon foundation)
├── .github/                 Workflows, smoke checks and scripts
├── CHANGELOG.md
├── PORTING.md               What moved from the Next.js site, and the differences
└── release-please-config.json
```

## Contributing

1. Open an issue that describes the change.
2. Create a branch and make the change. Keep it focused, and run `bun run check` in `web/` and the Cargo checks in `server/` before pushing.
3. Open a pull request whose body contains `Closes #N` for the issue.
4. Use a Conventional Commit title for the pull request, such as `fix: correct the pricing label`. CI rejects other titles.
5. Merge when CI is green.

Follow the Carbon rules in `docs/CARBON_FOUNDATION.md`: use Carbon components and tokens, and do not redefine `--cds-*` tokens. Follow the Solid conventions: signals and stores, `<Show>`/`<For>`/`<Portal>`, `class` rather than `className`, no destructured props, and only `web/src/api.ts` calls servers.

## Security

Do not commit secrets, keys or credentials. Only public values may reach the browser (variables starting with `NEXT_PUBLIC_`). The server sends strict security headers on every answer (HSTS, a content security policy, `nosniff`, a strict referrer policy, frame blocking and `Cross-Origin-Opener-Policy`), never serves dot files other than `/.well-known/`, and reads nothing outside `web/dist`.

To report a vulnerability, use the security report link on https://kmerhosting.com/security. Please do not open a public issue for security problems.
