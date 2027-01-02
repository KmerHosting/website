// The modification date of each page in each language, for the sitemap.
//
// sitemap-dates.json holds, for every entry, a fingerprint of what the page says and the date that
// text appeared. The fingerprint is taken from the title, the description and the text and links
// of <main>, rendered with the catalog of the repository: a change of markup, styles or shared
// header and footer dates nothing, and a changed page changes only its own entries.
//
//   bun run sitemap:dates          after a change of page text (needs .ssr/, made by the build)
//   bun run sitemap:dates --check  fails when the file is out of date (CI)
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { SUPPORTED_LOCALES } from '../src/lib/locales'

const root = resolve(import.meta.dir, '..')
export const datesFile = join(root, 'sitemap-dates.json')

/** Path, then language, then "fingerprint date". */
export type PageDates = Record<string, Record<string, string>>

/** The changelog is dated by CHANGELOG.md, which each release rewrites. */
export const undated = new Set(['/changelog'])

export function readPageDates(): PageDates {
  return JSON.parse(readFileSync(datesFile, 'utf8')) as PageDates
}

export function fingerprint(html: string) {
  const title = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? ''
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''
  const main = (/<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '')
    .replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '')
    .replace(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
  return createHash('sha256').update(`${title}\n${description}\n${main}`).digest('hex').slice(0, 12)
}

if (import.meta.main) {
  const ssr = await import(join(root, '.ssr', 'ssr.js'))
  const check = process.argv.includes('--check')
  const known = readPageDates()
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z')
  const next: PageDates = {}
  const changed: string[] = []
  for (const path of ssr.sitemapPaths() as string[]) {
    if (undated.has(path)) continue
    next[path] = {}
    for (const locale of SUPPORTED_LOCALES) {
      const hash = fingerprint(ssr.renderPage({ path, locale, assets: '', faviconHash: '' }).html)
      const before = known[path]?.[locale]
      if (before?.startsWith(`${hash} `)) next[path][locale] = before
      else {
        next[path][locale] = `${hash} ${now}`
        changed.push(`${locale} ${path}`)
      }
    }
  }
  const text = `${JSON.stringify(next, null, 1)}\n`
  if (check && text !== readFileSync(datesFile, 'utf8')) {
    console.error(`sitemap-dates.json is out of date (${changed.length} changed, for example ${changed.slice(0, 3).join(', ')}): run "bun run sitemap:dates" in web/ and commit the file.`)
    process.exit(1)
  }
  if (!check) writeFileSync(datesFile, text)
  console.log(`Page dates: ${changed.length} changed.`)
}
