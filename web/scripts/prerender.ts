// Renders every page of the site in every language to dist/_pages, and writes the data files the
// Rust server reads (dist/_data). Runs after `vite build` and `vite build --ssr`, and again every
// 10 minutes on the server (deploy/kmerhosting.com-render.timer) so live prices stay current,
// as Next.js revalidated them every 10 minutes.
//
// KH_LIVE_CATALOG=0 skips the live catalog (offline builds, CI); pages then use the static prices.
// The new pages are written to a fresh directory and swapped in with one rename of a symlink, so
// the server never reads a half-written set.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { SUPPORTED_LOCALES } from '@kmerhosting/i18n'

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

async function loadLiveCatalog() {
  if (process.env.KH_LIVE_CATALOG === '0') {
    console.log('live catalog: skipped (KH_LIVE_CATALOG=0), static prices')
    return
  }
  const items = await ssr.getLiveServices()
  ssr.setLiveServices(items)
  console.log('live catalog: loaded')
}

const buildTime = new Date()
const gitDates = new Map<string, Date>()
function lastModified(entry: { sources: string[] }) {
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

await loadLiveCatalog()
const assets = assetTags()
const hash = faviconHash()
const stamp = `${Date.now()}`
const target = join(dist, `_pages-${stamp}`)
const routes: string[] = ssr.routeList()
let count = 0
for (const locale of SUPPORTED_LOCALES) {
  for (const path of routes) {
    const { html } = ssr.renderPage({ path, locale, assets, faviconHash: hash })
    write(join(target, locale, pageFile(path)), html)
    count += 1
  }
}

const data = join(target, '_data')
write(join(data, 'routes.json'), JSON.stringify({ routes: routes.filter((path) => !path.startsWith('/_')), locales: SUPPORTED_LOCALES }, null, 2))
write(join(data, 'catalog-offers.json'), ssr.catalogOffersJson())
write(join(data, 'language-suggestion.json'), JSON.stringify(ssr.languageSuggestionData()))
write(join(data, 'llms.txt'), ssr.llmsTxt())
write(join(data, 'llms-full.txt'), ssr.llmsFullTxt())
write(join(data, 'sitemap.xml'), ssr.sitemapXml(lastModified))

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
