// Writes src/lib/service-guides.json: the localized title and address slug of the blog guides the
// service pages link to, read from the editorial folder of the guides.
//
//   bun scripts/gen-service-guides.ts <editorial folder>
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { guidePages } from '../src/lib/service-guides-pages'
import { SUPPORTED_LOCALES } from '../src/lib/locales'

const folder = process.argv[2]
if (!folder) throw new Error('Give the editorial folder.')
const json = (file: string) => JSON.parse(readFileSync(join(folder, file), 'utf8'))
const state = json('state.json') as Record<string, { languages: Record<string, { slug: string; state: string }> }>

function title(id: string, locale: string): string {
  if (locale !== 'en') return (json(`translations/${locale}/${id}.json`) as { s: string[] }).s[0]
  const head = readFileSync(join(folder, 'articles', `${id}.md`), 'utf8').split('\n')[1]
  return (JSON.parse(head) as { title: string }).title
}

const ids = [...new Set(Object.values(guidePages).flat())].sort()
const guides = Object.fromEntries(ids.map((id) => [id, Object.fromEntries(SUPPORTED_LOCALES.map((locale) => {
  const version = state[id]?.languages[locale]
  if (version?.state !== 'published' || !version.slug) throw new Error(`${id} is not published in ${locale}`)
  return [locale, [title(id, locale).trim(), version.slug]]
}))]))
writeFileSync(resolve(import.meta.dir, '../src/lib/service-guides.json'), `${JSON.stringify(guides, null, 1)}\n`)
console.log(`${ids.length} guides in ${SUPPORTED_LOCALES.length} languages`)
