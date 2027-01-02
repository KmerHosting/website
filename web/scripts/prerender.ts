// Renders every page of the site in every language to dist/_pages, and writes the data files the
// Rust server reads (dist/_pages/_data). Runs after `vite build` and `vite build --ssr`.
//
// The live catalog (prices, and whether Free Hosting and Free VPS are open) is read once. Next.js
// read it again every 10 minutes; here the Rust server does (server/src/live.rs):
// - Availability changes what several pages show, so they are rendered for each of the four
//   combinations. The set with both open is the base; for the three others only the files that
//   differ are written, under _pages/_status/<key>/ (see `variantKey`). The server serves the
//   files of the combination the live catalog shows.
// - Prices are rendered as the build read them and listed in _data/live-prices.json. Every plan
//   carries its live price key, so the pricing islands and the compare page show a newer price
//   in the browser (lib/live-prices.ts).
//
// KH_LIVE_CATALOG=0 skips the live catalog (offline builds, CI); pages then use the static prices.
// The new pages are written to a fresh directory and swapped in with one rename of a symlink, so
// the server never reads a half-written set.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import { readPageDates } from './page-dates'

const root = resolve(import.meta.dir, '..')
const repo = resolve(root, '..')
const dist = process.env.WEB_DIST ? resolve(process.env.WEB_DIST) : join(root, 'dist')
// The renderer is imported at run time (it is built by `vite build --ssr`).
const ssr = await import(join(root, '.ssr', 'ssr.js'))

type Manifest = Record<string, { file: string; css?: string[]; isEntry?: boolean }>

function assetTags() {
  const manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8')) as Manifest
  const entry = Object.values(manifest).find((item) => item.isEntry)
  if (!entry) throw new Error('No entry in the Vite manifest: run `vite build` first.')
  const css = (entry.css ?? []).map((file) => `<link rel="stylesheet" href="/${file}"/>`).join('')
  return `${css}<script type="module" src="/${entry.file}"></script>`
}

function faviconHash() {
  const digest = createHash('sha256').update(readFileSync(join(root, 'public', 'favicon.ico'))).digest()
  return BigInt(`0x${digest.subarray(0, 8).toString('hex')}`).toString(36).slice(0, 13)
}

async function loadLivePayload(): Promise<unknown> {
  if (process.env.KH_LIVE_CATALOG === '0') {
    console.log('live catalog: skipped (KH_LIVE_CATALOG=0), static prices')
    return null
  }
  const payload = await ssr.fetchLivePayload()
  console.log(ssr.livePriceMap(payload) ? 'live catalog: loaded' : 'live catalog: not readable, static prices')
  return payload
}

/** Directory name of an availability combination: `hosting-open-vps-closed` and so on. */
function variantKey(hostingOpen: boolean, vpsOpen: boolean) {
  return `hosting-${hostingOpen ? 'open' : 'closed'}-vps-${vpsOpen ? 'open' : 'closed'}`
}

const buildTime = new Date()
const pageDates = readPageDates()
const gitDates = new Map<string, Date>()
/** The recorded date of the page in this language, never the time of the build. A page that has
 * none yet is dated by the last commit of its source files. */
function lastModified(entry: { path: string; sources: string[] }, locale: string) {
  const recorded = pageDates[entry.path]?.[locale]?.split(' ')[1]
  return recorded ? new Date(recorded) : sourceDate(entry)
}

function sourceDate(entry: { sources: string[] }) {
  const key = entry.sources.join('\n')
  const known = gitDates.get(key)
  if (known) return known
  let date = buildTime
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...entry.sources], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim()
    const parsed = out ? new Date(out) : null
    if (parsed && !Number.isNaN(parsed.getTime())) date = parsed
  } catch { /* outside git: build time */ }
  gitDates.set(key, date)
  return date
}

function pageFile(path: string) {
  return path === '/' ? 'index.html' : `${path.slice(1)}.html`
}

function write(file: string, content: string) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const payload = await loadLivePayload()
const assets = assetTags()
const hash = faviconHash()
const stamp = `${Date.now()}`
const target = join(dist, `_pages-${stamp}`)
const routes: string[] = ssr.routeList()

/** Every file of one availability combination, by path under the set (pages and data files). */
function renderSet(hostingOpen: boolean, vpsOpen: boolean): Map<string, string> {
  ssr.setLiveServices(ssr.applyLivePayload(ssr.services, ssr.withAvailability(payload, hostingOpen, vpsOpen)))
  const files = new Map<string, string>()
  for (const locale of SUPPORTED_LOCALES) {
    for (const path of routes) {
      files.set(join(locale, pageFile(path)), ssr.renderPage({ path, locale, assets, faviconHash: hash }).html)
    }
  }
  files.set(join('_data', 'catalog-offers.json'), ssr.catalogOffersJson())
  files.set(join('_data', 'llms.txt'), ssr.llmsTxt())
  files.set(join('_data', 'llms-full.txt'), ssr.llmsFullTxt())
  files.set(join('_data', 'sitemap.xml'), ssr.sitemapXml(lastModified))
  return files
}

const base = renderSet(true, true)
for (const [file, content] of base) write(join(target, file), content)
const count = routes.length * SUPPORTED_LOCALES.length
const variants: Record<string, number> = {}
for (const [hostingOpen, vpsOpen] of [[false, true], [true, false], [false, false]] as const) {
  const key = variantKey(hostingOpen, vpsOpen)
  let changed = 0
  for (const [file, content] of renderSet(hostingOpen, vpsOpen)) {
    if (base.get(file) === content) continue
    write(join(target, '_status', key, file), content)
    changed += 1
  }
  variants[key] = changed
}
ssr.setLiveServices(ssr.services)

const data = join(target, '_data')
write(join(data, 'routes.json'), JSON.stringify({ routes: routes.filter((path) => !path.startsWith('/_')), locales: SUPPORTED_LOCALES }, null, 2))
write(join(data, 'language-suggestion.json'), JSON.stringify(ssr.languageSuggestionData()))
// What the server needs to pick a set and to know whether the prices of the pages are current.
write(join(data, 'live-prices.json'), JSON.stringify({ prices: ssr.livePriceMap(payload), renderedAt: new Date().toISOString() }, null, 2))
write(join(data, 'status-variants.json'), JSON.stringify({ base: variantKey(true, true), variants: Object.keys(variants) }, null, 2))

// Swap: _pages is a symlink to the newest set; older sets are removed.
const link = join(dist, '_pages')
const temp = join(dist, `_pages.next-${stamp}`)
symlinkSync(`_pages-${stamp}`, temp)
renameSync(temp, link)
for (const name of readdirSync(dist)) {
  if (name.startsWith('_pages-') && name !== `_pages-${stamp}`) rmSync(join(dist, name), { recursive: true, force: true })
}
if (!existsSync(join(link, 'en', 'index.html'))) throw new Error('prerender: the home page is missing')
console.log(`prerender: ${count} pages (${routes.length} paths × ${SUPPORTED_LOCALES.length} languages) in ${dist}/_pages`)
console.log(`prerender: availability variants ${Object.entries(variants).map(([key, files]) => `${key} ${files} files`).join(', ')}`)
