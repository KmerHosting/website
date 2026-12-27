// Full build of the website: browser bundle, renderer, then every page in every language.
// Output in dist/: static files and assets, _pages/<locale>/<path>.html and _data/*.json, read by
// the Rust server (WEB_DIST).
import { $ } from 'bun'

await $`bunx --bun vite build`
await $`bunx --bun vite build --ssr src/ssr.tsx`
await $`bun scripts/prerender.ts`
// The blog and the documentation load the click statistics from here.
const visits = await Bun.build({ entrypoints: ['src/visits.ts'], outdir: 'dist', naming: 'visits.js', format: 'iife', minify: true })
if (!visits.success) throw new AggregateError(visits.logs, 'visits.js failed')
