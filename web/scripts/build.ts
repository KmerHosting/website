// Full build of the website: browser bundle, renderer, then every page in every language.
// Output in dist/: static files and assets, _pages/<locale>/<path>.html and _data/*.json, read by
// the Rust server (WEB_DIST).
import { $ } from 'bun'

await $`bunx --bun vite build`
await $`bunx --bun vite build --ssr src/ssr.tsx`
await $`bun scripts/prerender.ts`
// Texts of the privacy card and dialogs, read when one of them is shown.
await $`mkdir -p dist/consent && cp -r src/lib/i18n/consent/. dist/consent/`
// The blog and the documentation load the privacy choices and the accepted statistics from here.
const visits = await Bun.build({ entrypoints: ['src/visits.ts'], outdir: 'dist', naming: 'visits.js', format: 'iife', minify: true })
if (!visits.success) throw new AggregateError(visits.logs, 'visits.js failed')
