# Porting notes: Next.js to Rust + SolidJS

This repository replaces [KmerHosting/website](https://github.com/KmerHosting/website) (Next.js 16, React 19, next-intl, `@carbon/react`), ported from its `main` at version 1.58.0. The goal was the same site, not a new one: same URLs, same HTML, same headers, cookies and redirects, same translations, same Carbon look. This file explains the approach, lists where each part went, and records every difference that remains.

## Approach: prerendered Solid pages, served by Rust

Two options were weighed for server-side HTML:

1. Rust templates (askama, maud) for the static pages, with Solid islands for the interactive parts.
2. Solid's own server renderer (`solid-js/web` `renderToString`) run at build time for every page, with the interactive parts hydrated as islands, and a Rust server in front of the result.

The second was chosen because it keeps the HTML closest to the current site. The Next.js pages are large component trees (Carbon UI Shell, grids, tiles, structured lists, accordions, 25 languages of copy assembled from overlays). With option 2 the components are ported once, in the same shape, and the copy, catalog and SEO modules (`lib/*.ts`, `lib/i18n/*.json`, `messages/*.json`) run unchanged; with option 1 every page would have been written a second time as a template, and every copy module re-expressed in Rust, with the HTML drifting from the original in thousands of small ways.

How it works:

- `web/scripts/build.ts` runs Vite twice (browser bundle, then a server renderer) and `web/scripts/prerender.ts`, which renders each of the 54 paths in each of the 25 languages to `web/dist/_pages/<locale>/<path>.html` (1,350 pages), plus the 404, 500 and maintenance screens, and writes the data files (`sitemap.xml`, `llms.txt`, `llms-full.txt`, `catalog-offers.json`, `language-suggestion.json`).
- Pages render under `NoHydration`: the HTML is plain and needs no JavaScript. Each interactive part is an island (`web/src/island.tsx`): rendered in place with its own hydration keys inside `<kh-island data-name data-props>`, and hydrated in the browser by name from `web/src/islands/registry.ts`. Fourteen islands: site header, promo banner, newsletter, domain search, stack rails, pricing catalog, catalog pricing sections, product waitlist form, invoice verification, FAQ search, quick start copy button, manual download dialog, affiliate and partner application forms.
- Carbon behaviours that need no state (accordion, copy button, tooltips, notifications, data centre map, theme, scroll effects, connection status, referral links, Brevo chat) are small delegated scripts in `web/src/behaviors/`, so the markup stays static.
- `web/src/carbon/` holds Solid versions of the Carbon React components the site uses, producing the same markup and classes (including the details: `cds--header__menu-item` without `--current` when `aria-current="page"`, `col-start-auto` for a zero offset, the v12 tile arrow icon the site enables, helper text ids, `search-input-<id>` ids...). `@carbon/styles` 1.121.0 supplies the CSS, with the site's Sass unchanged.
- The Rust server (`server/`) answers everything per request from those files: locale resolution, redirects, maintenance, referral cookies, the language suggestion card (the only per-visitor part of a page, filled into a `<kh-slot>`), API and metadata routes, static files.
- Live catalog: Next.js revalidated it every 10 minutes. Here the Rust server reads it every 10 minutes (`server/src/live.rs`, `LIVE_CATALOG_URL`) and keeps the last good answer, with no Bun at run time. Availability: the renderer writes the pages for the four combinations of Free Hosting and Free VPS open or closed (the three that are not the base hold only the files that differ, about 100 each, under `_pages/_status/<set>/`), and the server serves the set the catalog shows, so the out-of-stock state is in the HTML as before. Prices: pages are rendered with the prices of the build; every plan carries its live price key in the island props, `GET /api/live-catalog` lists the live prices, and the pricing islands and the compare page show a newer price once the page has loaded. The structured data (`Offer` prices) and `llms.txt` keep the prices of the build until the next deploy; `/api/live-catalog` reports `pagesCurrent: false` when they differ. The renderer writes a fresh build and swaps the `_pages` symlink in one rename, so a request never sees a half-written set.

How parity was checked: the Next.js site was built and run locally from the source repository, and the HTML of every page in English and French (120 pages) was compared element by element with the Solid output after normalising React ids and Next.js asset links (`/tmp` tooling, not committed). Headers, status codes, redirects and cookies were compared with curl on the same URLs, and the data files byte for byte (`catalog-offers.json`, `llms.txt`, `llms-full.txt` are identical; `sitemap.xml` differs only in `<lastmod>`, which is the build or last-commit date).

## Inventory of the source

| Area | Source | Count |
| --- | --- | --- |
| Pages | `app/**/page.tsx` | 41 (34 pages, 5 legal aliases, maintenance, `services/[slug]` for 17 catalog entries) |
| Route handlers | `app/**/route.ts` | 6 (`/api/health`, `/api/v1`, `/api/v1/catalog/offers`, `/llms.txt`, `/llms-full.txt`, `/brand/logo-mark-white.png`) |
| Metadata routes | `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`, `app/favicon.ico`, `app/apple-icon.png` | 5 |
| Layout and status screens | `app/layout.tsx`, `not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx` | 5 |
| Request logic | `proxy.ts`, `next.config.mjs`, `i18n/request.ts` | 3 |
| Components | `components/`, `components/sections/` | 52 |
| Copy, catalog, SEO modules | `lib/` | 46 modules, `lib/i18n/` overlays |
| Translations | `messages/*.json` | 25 files |
| Styles | `app/*.scss`, `app/status-screens.css` | 26 files |
| Static files | `public/` | logos, downloads, favicons, `.well-known/security.txt` |
| Scripts | `scripts/` | Carbon audit, catalog audit, i18n test, live catalog test |
| CI and operations | `.github/workflows/`, `.github/scripts/smoke.sh`, `.github/smoke-checks.txt`, release-please files | 4 workflows |

The source has no `supabase/` directory (no migrations, no Edge Functions), no Dockerfile and no nginx or systemd files: the production units and `/usr/local/sbin/kmerhosting.com-deploy` live only on the server, so the ones in `deploy/` are new, written for the Rust binary with the same names, paths and port.

## Parity table

Status: **ported** (same behaviour), **partial** (same purpose, a documented difference), **not ported** (with the reason).

### Requests (proxy.ts, next.config.mjs, i18n/request.ts)

| Feature | Rust / Solid location | Status | Notes |
| --- | --- | --- | --- |
| Locale prefix `/<locale>/...` rewritten to the page (case-insensitive, as Next.js matched it) | `server/src/locale.rs` `strip_prefix`, `app.rs` `route` | ported | `/FR/pricing` shows the page in the browser's language, as before. |
| Locale of unprefixed URLs: `kh_locale` cookie, then `Accept-Language`, then English | `locale.rs` `resolve` (port of `resolveLocale`/`normalizeLocale` of `@kmerhosting/i18n` 0.4.0) | ported | Same quirks: quality values ignored, `zh`/`zh-CN`/`zh-SG`/`zh-Hans` -> `zh-Hans`; `zh-TW`/`zh-HK`/`zh-MO`/`zh-Hant` (and `zh-Hant-*`) -> `zh-Hant` (Traditional Chinese, added in #7; the language list lives in `web/src/lib/locales.ts` because `@kmerhosting/i18n` is archived at 0.4.0). |
| `/` redirected (307) to the browser's language when no `kh_locale` and `Accept-Language` not English | `app.rs` `proxy_redirect` | ported | Location `/fr?…` (Next.js normalised `/${locale}/` to `/fr`; same here). |
| Trailing slash removed (308) | `app.rs` `handle` | ported | |
| Redirects of `next.config.mjs` (docs, roadmap, login, products, cart, checkout, old service slugs) | `app.rs` `configured_redirect` | ported | Case-insensitive, query kept, locale kept as written. |
| Security headers (HSTS, CSP, nosniff, Referrer-Policy, Permissions-Policy, COOP) on every answer | `app.rs` `security_headers` | ported | |
| Long cache for `/os-logos/*`, `/platform-logos/*`, `/brand/*` | `app.rs` `static_response` | ported | |
| Maintenance switch: platform status cached 20 s, stale answer served while refreshing, 1.5 s timeout, fail open | `server/src/platform.rs` | ported | |
| Maintenance answer: 503, `Retry-After` (seconds to the expected end, min 60, else 600), `Cache-Control: no-store`, plain fallback page | `app.rs` `maintenance` | partial | Same status and headers. The screen is in the language of the request (prefix, cookie or browser); Next.js fetched it without the prefix, so `/fr/...` could show the English screen. The expected end is printed by the browser in the visitor's time zone (`behaviors/status.ts`); Next.js printed it in UTC first, then switched. |
| Files (`/\.[a-z0-9]+$/i`), `/api/*` and the health check stay up during a maintenance | `app.rs` | ported | |
| `/maintenance` outside a maintenance: 307 to the home page of its language | `app.rs` `proxy_redirect` | ported | During a maintenance it shows the screen with 200, as the page did. |
| Referral cookies `kh_ref` (60 days) and `kh_ref_sub`, set or cleared from `?ref=&sub=` on proxied answers below 500 | `app.rs` `set_ref_cookies` | ported | Same attributes (`Path=/; Expires; Max-Age=5184000; Secure; SameSite=lax`, not HttpOnly). |
| Proxy matcher (not on `/_next`, `/api`, `/favicon.ico`, `/robots.txt`, `/sitemap.xml`) | `app.rs` `handle` | ported | |
| Language suggestion from `CF-IPCountry`, hidden once `kh_locale` or `kh_lang_hint` is set | `site.rs` `Suggestions`, `app.rs` `fill_language_suggestion`; card HTML from `web/src/components/language-suggestion.tsx`; close and choice in `behaviors/language-suggestion.ts` | ported | Not on `/verify-invoice` (no analytics or chat there either). |
| `x-kh-timezone`, `x-kh-preferred-language` headers of `i18n/request.ts` | none | not ported | Nothing in front of the site sets them; with no header both fell back to UTC and the cookie or browser, which is what happens now. |

### Routes and files

| Route | Rust / Solid location | Status | Notes |
| --- | --- | --- | --- |
| `GET /api/health` | `app.rs` (`HEALTH`) | ported | Same JSON, byte for byte, `no-store`. Also under a locale prefix (`/fr/api/health`), as before. |
| `GET /api/v1` | `app.rs` (`API_V1`) | ported | Same JSON, `no-store`. |
| `GET /api/v1/catalog/offers` | `_data/catalog-offers.json`, written by `web/scripts/prerender.ts` from `lib/catalog.ts` | ported | Identical bytes. |
| Other methods on route handlers | `app.rs` `get_only` | ported | 405 with `Allow`, `OPTIONS` 204. |
| `/llms.txt`, `/llms-full.txt` | `_data/*.txt` from `web/src/lib/llms.ts` | partial | Identical bytes, same cache header. Availability follows the live catalog (one file per set); prices are those of the last build (Next.js: hourly). |
| (new) `GET /api/live-catalog` | `server/src/live.rs` | new | Live prices by key, availability of the free plans and `pagesCurrent`, for the pricing islands and the compare page. `public, max-age=60`. |
| `/sitemap.xml` | `web/src/sitemap.ts` -> `_data/sitemap.xml` | ported | Same 1,175 entries with all language alternates; `<lastmod>` from the last commit touching each page's sources. |
| `/robots.txt`, `/manifest.webmanifest` | `app.rs` constants | ported | Identical bodies and content types. |
| `/brand/logo-mark-white.png` | `app.rs` (serves `public/brand/logo_transparent_white.png`) | ported | |
| `/favicon.ico`, `/apple-icon.png`, `public/` files, `/.well-known/` | `site.rs` `static_file` + `tower-http` `ServeFile` | ported | Conditional requests and ranges supported. Dot files other than `/.well-known/` are refused. |
| `/_next/*` | `/_assets/*` (hashed, `immutable`) | partial | Different asset paths: Next.js chunks are replaced by the Vite bundle. |
| Compression | `tower-http` `CompressionLayer` (gzip, brotli) | ported | Next.js compressed with gzip. |

### Pages

All pages are rendered in the 25 languages, with the same `<title>`, description, canonical, `hreflang` alternates (including `x-default`), Open Graph and Twitter tags, JSON-LD and robots directives as before (`web/src/seo/metadata.ts`, `web/src/lib/seo-metadata.ts`, `web/src/lib/structured-data.ts`).

| Page | Solid location | Status | Notes |
| --- | --- | --- | --- |
| `/` | `web/src/pages/home.tsx`, `components/sections/*` | ported | Data centre map hover moved to `data-marker`/`data-place` attributes for a static script. Hero image preloads (`<link rel="preload">` for two images) are not emitted: performance hint only. |
| `/services`, `/services/<slug>` (17) | `pages/services.tsx`, `pages/services_slug.tsx`, `components/catalog-detail-page.tsx` | ported | An unknown slug now answers a real 404 (Next.js sent the not-found screen with 200). |
| `/pricing` | `pages/pricing.tsx`, `components/pricing-catalog.tsx` (island) | ported | |
| `/compare`, `/infrastructure`, `/integrations` | `pages/*.tsx`, `components/integrations-client.tsx` | ported | Integrations: two SVG preloads not emitted (performance hint only). |
| `/shared-hosting`, `/reseller-hosting`, `/vps-hosting`, `/email-hosting`, `/domain-registration` | `pages/*.tsx`, `components/service-landing-page.tsx`, `components/sections/cloud-landing.tsx` | ported | Next.js streamed part of the metadata of these pages into `<body>`; it is in `<head>` here. |
| `/about`, `/careers`, `/changelog`, `/partners`, `/partners/apply`, `/affiliates`, `/affiliates/apply`, `/referral` | `pages/*.tsx` | ported | The changelog page reads `CHANGELOG.md` at build time (Next.js at request time). |
| `/help`, `/faq`, `/support`, `/security`, `/sla`, `/sitemap` | `pages/*.tsx`, `components/faq-explorer.tsx`, `components/manual-download.tsx` (islands) | ported | Support links that open the Brevo chat carry `data-kh-livechat` for the delegated script. |
| `/verify-invoice` | `pages/verify-invoice.tsx`, `components/invoice-verification.tsx` (island) | partial | The page is the same for every visitor and the island reads `?id=` in the browser, then calls `dashboard-public-catalog?document=` as before. The prerendered HTML shows the loading tile where Next.js rendered the result. `noindex` and `Referrer-Policy: origin` meta kept. |
| `/legal`, `/terms`, `/privacy`, `/refund`, `/cookies`, `/ai-usage`, `/trademark-guidelines`, `/third-party-notices` | `pages/*.tsx`, `components/legal-policy-page.tsx` | ported | |
| `/ai-usage-policy`, `/privacy-policy`, `/cookie-policy`, `/refund-policy`, `/terms-of-service` | `app.rs` `ALIASES` | partial | Now a real 307 to the short address (locale prefix kept: `/fr/privacy-policy` -> `/fr/privacy`). Next.js answered 200 and redirected in the page. |
| `/maintenance` | `pages/maintenance.tsx` -> `_maintenance.html` | ported | See the maintenance rows above. |
| 404 | `pages/not-found.tsx` -> `_not-found.html` | ported | Real 404 in the request's language. |
| 500 (`error.tsx`, `global-error.tsx`) | `pages/error.tsx` -> `_error.html` | partial | Served when a data file is missing. Errors in islands no longer replace the page (there is no React error boundary): the static page stays. |
| `loading.tsx` | none | not ported | Pages are prerendered; there is no route loading state. |
| Route entry motion (`CarbonMotionBoundary`) | `styles/` (`carbon-motion-page`) on the page wrapper | ported | Every page load is a full page, so the entrance motion runs on each. |

### Components and behaviours

| Source | Solid location | Status | Notes |
| --- | --- | --- | --- |
| `site-header.tsx`, `site-header-shell.tsx`, `site-account-state.tsx` | `components/site-header.tsx` (island), `site-account-state.tsx` | ported | UI Shell markup identical; menus, side nav, language and theme switchers hydrate. |
| `site-footer.tsx`, `payment-methods-strip.tsx`, `trust-standards-strip.tsx` | same names | ported | |
| `promo-banner.tsx`, `newsletter-signup.tsx`, `product-waitlist-form.tsx` | same names (islands) | ported | Supabase calls moved to `web/src/api.ts`. |
| `domain-search.tsx`, `hero-domain-search.tsx`, `domain-api-tutorial.tsx` | `components/domain-search.tsx`, `domain-api-tutorial.tsx` | ported | |
| `catalog-pricing-sections.tsx`, `pricing-card.tsx`, `sections/home-pricing-*` | `components/catalog-pricing-sections.tsx`, `pricing-card.tsx`, `pricing-catalog.tsx`, `sections/pricing-catalog.tsx` | ported | |
| `stack-rails.tsx` | none | removed | Replaced on the home page by the service cards of `components/sections/hero-services.tsx`. |
| `affiliate-application-form.tsx`, `partner-application-form.tsx`, `turnstile.tsx` | same names + `application-form-shared.ts` | ported | Same fields, validation, Turnstile and Edge Function calls. |
| `invoice-verification.tsx`, `faq-explorer.tsx`, `manual-download.tsx`, `integrations-client.tsx` | same names | ported | Manual download dialog keeps the Carbon `ComposedModal` markup, focus return and Escape. |
| `language-suggestion.tsx`, `language-flag.tsx` | same names, filled by the server | ported | |
| `datacenter-locations.tsx`, `hero-backdrop.tsx`, `product-shot.tsx`, `panel-demo-*.tsx`, `info-section.tsx`, `floating-toast.tsx`, `service-landing-page.tsx`, `catalog-detail-page.tsx`, `legal-policy-page.tsx`, `status-screen.tsx`, `site-status-screen.tsx`, `brevo-chat.tsx` | same names | ported | |
| `carbon-theme-provider.tsx`, `switcher-thumbs.tsx`, `scroll-effects.tsx`, `connection-status.tsx`, `ref-links.tsx` | `behaviors/theme.ts`, `switcher-thumbs.ts`, `scroll-effects.ts`, `connection-status.tsx`, `ref-links.ts` | ported | Same effects, as page-wide scripts. |
| `page-loading.tsx` | none | not ported | Used only by `loading.tsx`. |
| Google Analytics (`next/script`) | `web/src/document.tsx` | ported | Same tags, not on `/verify-invoice`. |
| `next/font` (Google Sans Flex, Roboto Mono) | `@fontsource-variable/*` | ported | Same families, self-hosted. The font `Link` preload headers of Next.js are not sent. |
| `next/image` | plain `<img>` with the same sizes and `loading` | partial | No image optimisation endpoint (`/_next/image`); the source files are served as they are. |

### Scripts, CI, operations

| Source | Location | Status | Notes |
| --- | --- | --- | --- |
| `scripts/audit-carbon.mjs` | `web/scripts/audit-carbon.ts` | ported | Same rules on the Solid sources (native controls only in `src/carbon/`, Carbon dependencies, header, footer, homepage, pricing, catalog detail, Sass rules). |
| `scripts/audit-catalog.ts` | `web/scripts/audit-catalog.ts` | ported | |
| `scripts/test-public-pages-i18n.ts` | `web/scripts/test-public-pages-i18n.ts` | ported | |
| `scripts/test-live-catalog.ts` | `web/scripts/test-live-catalog.ts` | ported | Offline parser test, in CI. |
| (new) | `web/scripts/test-islands.ts`, `web/scripts/check-live-catalog.ts` | new | Island registry check; live catalog fetch in a separate, non-blocking CI job. |
| (new) | `server/src/*` unit tests, `server/tests/http.rs` | new | 25 tests: locales, redirects, maintenance, cookies, static files, headers, API bodies. |
| `.github/workflows/ci.yml` | `ci.yml` + `release.yml` | partial | GitHub-hosted `ubuntu-24.04` instead of the self-hosted runner. Release Please moved to `release.yml` (after CI succeeds on `main`) and no longer calls the deployment. |
| `.github/workflows/deploy.yml` | `deploy.yml` | partial | Same SSH steps, paths and health check; the homepage check looks for the prerendered page instead of a Next.js error digest. Manual trigger only until production is switched. Still on the self-hosted runner, which reaches the server. |
| `.github/workflows/smoke.yml`, `smoke.sh`, `smoke-checks.txt` | same files | ported | On `ubuntu-24.04`; three checks added (`/llms.txt`, `/api/health`, `/api/v1/catalog/offers`). |
| `.github/workflows/diagnose-runtime.yml` | none | not ported | One-off diagnostic for the Next.js runtime on a `diag/` branch. |
| Production units, deploy script (on the server only) | `deploy/` | new | `kmerhosting.com.service` (port 5555), `kmerhosting.com-auto-deploy.service`, `kmerhosting.com-deploy`, `auto-deploy.sh`. No render timer: the server follows the live catalog itself. Not installed anywhere yet. |
| `release-please-config.json`, `.release-please-manifest.json` | same files, `version.txt` | partial | `simple` release type that also bumps `web/package.json` and `server/Cargo.toml`. |

## Differences worth knowing

1. Status codes that Next.js got wrong are now right: unknown `/services/<slug>` is a 404, the five legal aliases are 307 redirects.
2. `POST` and other methods on pages still answer the page, as Next.js did; on the API routes they answer 405.
3. Asset paths: `/_next/static/...` became `/_assets/...`. Old cached HTML that points at `/_next/` assets gets 404s for them (the pages themselves are `no-store`, so this only lasts until reload).
4. No image optimisation or font preload headers (performance hints, not content).
5. The bundle loaded on every page is about 116 kB (minified, before compression), most of it Carbon icon paths shared by the islands.

## For the owner

- `@kmerhosting/i18n` is installed from `https://codeload.github.com/KmerHosting/i18n-legacy/tar.gz/refs/tags/v0.4.0`, as in the source. CI must be able to download it (it does today for the Next.js site).
- `LICENSE` is AGPL-3.0, as the owner confirmed; the source README said "private, all rights reserved".
- The source README said 20 languages; the site has 25. This README says 25.
- Production switch: install the units in `deploy/`, point `/opt/kmerhosting.com` at this repository, check the `User=` lines, then add `release: published` back to `deploy.yml`.
