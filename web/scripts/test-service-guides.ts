// The guides of the service pages: every listed guide has a title and an address in all languages,
// each page has two to four, and the free plans have none.
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import data from '../src/lib/service-guides.json'
import { guidesHeading, serviceGuides } from '../src/lib/service-guides'
import { guidePages } from '../src/lib/service-guides-pages'

const problems: string[] = []
const guides = data as Record<string, Record<string, string[]>>
for (const [page, ids] of Object.entries(guidePages)) {
  if (ids.length < 2 || ids.length > 4 || new Set(ids).size !== ids.length) problems.push(`${page}: needs two to four different guides`)
  for (const id of ids) for (const locale of SUPPORTED_LOCALES) {
    const [title, slug] = guides[id]?.[locale] ?? []
    if (!title?.trim()) problems.push(`${id} ${locale}: no title`)
    if (!/^[a-z0-9-]+$/.test(slug ?? '')) problems.push(`${id} ${locale}: no address`)
  }
}
for (const locale of SUPPORTED_LOCALES) {
  if (!guidesHeading(locale)) problems.push(`${locale}: no heading`)
}
if (serviceGuides('free-vps', 'en').length || serviceGuides('free-hosting', 'en').length) problems.push('the free plans must have no guides')
if (serviceGuides('php-hosting', 'fr')[0]?.href.startsWith('/fr/blog/articles/') !== true) problems.push('the French address has no /fr prefix')

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Service guides: ${Object.keys(guides).length} guides, ${Object.keys(guidePages).length} pages, ${SUPPORTED_LOCALES.length} languages.`)
