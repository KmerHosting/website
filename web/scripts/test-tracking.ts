// Every control of the site has a name in the usage statistics, or is left out on purpose
// (data-kh-notrack). Reads the built English pages, then the components for what appears only after
// a click. Writes docs/tracking-registry.json; `--check` also fails when that file is out of date.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { linkUse, websiteRoute } from '../src/lib/usage-routes'

const root = join(import.meta.dir, '..')
const KEY = /^[a-z0-9]+([._-][a-z0-9]+)*$/
const problems = new Set<string>()
const controls = new Map<string, Set<string>>()
const pages: Record<string, string | null> = {}
const add = (key: string, where: string) => {
  if (!KEY.test(key)) problems.add(`${where}: "${key}" is not a valid key`)
  controls.set(key, (controls.get(key) ?? new Set()).add(where))
}

const built = join(root, 'dist/_pages/en')
for (const name of new Bun.Glob('**/*.html').scanSync(built)) {
  // Error and maintenance pages are not counted.
  if (name.startsWith('_')) continue
  const path = `/${name.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`
  const file = join(built, name)
  const route = websiteRoute(path)
  pages[path] = route
  if (!route && path !== '/verify-invoice') problems.add(`${path}: no page name in src/lib/usage-routes.ts`)
  const page = { origin: 'https://kmerhosting.com', pathname: path }
  let excluded = 0
  new HTMLRewriter()
    .on('[data-kh-notrack]', { element(item) { if (item.canHaveContent && !item.selfClosing) { excluded++; item.onEndTag(() => { excluded-- }) } } })
    .on('a[href], button, summary, [role="tab"], [role="button"]', {
      element(item) {
        if (excluded || item.hasAttribute('data-kh-notrack')) return
        const named = item.getAttribute('data-kh-track')
        const href = item.getAttribute('href')
        const use = named ?? (item.tagName === 'a' && href
          ? linkUse({ href, hreflang: item.getAttribute('hreflang') ?? undefined, livechat: item.hasAttribute('data-kh-livechat'), download: item.hasAttribute('download') }, page)?.khTrack
          : undefined)
        if (use) add(use, route ?? 'other')
        else problems.add(`${path}: <${item.tagName}${item.getAttribute('id') ? ` id="${item.getAttribute('id')}"` : ''} class="${item.getAttribute('class') ?? ''}"${href ? ` href="${href}"` : ''}> has no data-kh-track`)
      },
    })
    .transform(readFileSync(file, 'utf8'))
}

// Buttons in the components, shown or not in a built page.
for (const file of new Bun.Glob('src/{components,pages}/**/*.tsx').scanSync(root)) {
  const source = readFileSync(join(root, file), 'utf8')
  for (const match of source.matchAll(/<(button|summary|Button|IconButton)(?=[\s>])/g)) {
    // The tag ends at the first ">" outside braces and strings.
    let depth = 0
    let end = match.index
    for (; end < source.length; end++) {
      const char = source[end]
      if (char === '{') depth++
      else if (char === '}') depth--
      else if (char === '>' && !depth) break
    }
    const tag = source.slice(match.index, end)
    const literal = tag.match(/data-kh-track="([^"]+)"/)?.[1]
    if (literal) add(literal, 'component')
    else if (!/data-kh-(no)?track|\bhref=|\{\.\.\./.test(tag)) problems.add(`${file}:${source.slice(0, match.index).split('\n').length}: <${match[1]}> has no data-kh-track`)
  }
}

if (problems.size) {
  console.error(`Tracking check failed (${problems.size}):\n${[...problems].slice(0, 40).map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}

const registry = `${JSON.stringify({
  about: 'Names used in the usage statistics of kmerhosting.com. Written by web/scripts/test-tracking.ts.',
  pages: Object.fromEntries(Object.entries(pages).sort()),
  controls: Object.fromEntries([...controls].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, where]) => [key, where.size > 8 ? ['site'] : [...where].filter((item) => item !== 'component' || where.size === 1).sort()])),
}, null, 1)}\n`
const target = join(root, '../docs/tracking-registry.json')
if (process.argv.includes('--check') && (!existsSync(target) || readFileSync(target, 'utf8') !== registry)) {
  console.error('docs/tracking-registry.json is out of date: run "bun run test:tracking" in web/ and commit the file.')
  process.exit(1)
}
mkdirSync(join(root, '../docs'), { recursive: true })
writeFileSync(target, registry)
console.log(`Tracking check passed: ${Object.keys(pages).length} pages, ${controls.size} controls.`)
