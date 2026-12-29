// Short texts of the service pages (lib/detail-content.ts): every language has all of them, and the
// numbers, ranges and column rules still match the plan catalog.
import translations from '../src/lib/i18n/detail.json'
import { catalogUiCopy } from '../src/lib/catalog-ui-i18n'
import { findCatalogItem, isCatalogUnavailable, services } from '../src/lib/catalog'
import { getCatalogStatus } from '../src/lib/catalog-availability'
import { getCatalogDisplayItem } from '../src/lib/catalog-display'
import { detailContent, detailTexts } from '../src/lib/detail-content'
import { SUPPORTED_LOCALES } from '../src/lib/locales'

const problems: string[] = []
const texts = detailTexts()
const table = translations as Record<string, Record<string, string>>
for (const locale of SUPPORTED_LOCALES) {
  // The closing title is a whole sentence with the service name in it.
  if (!catalogUiCopy(locale).readyTitle.includes('{service}')) problems.push(`${locale}: the closing title has no {service}`)
  if (locale === 'en') continue
  for (const text of texts) {
    const translated = table[locale]?.[text]
    if (!translated) problems.push(`${locale}: missing "${text}"`)
    else for (const [slot] of text.matchAll(/\{\w+\}/g)) if (!translated.includes(slot)) problems.push(`${locale}: "${text}" lost ${slot}`)
  }
}

for (const { slug } of services) {
  const content = detailContent[slug]
  if (!content) { problems.push(`${slug}: no entry in lib/detail-content.ts`); continue }
  const item = getCatalogDisplayItem(findCatalogItem(slug)!)
  if (isCatalogUnavailable(getCatalogStatus(item))) continue
  const plans = item.pricing?.flatMap((group) => group.plans) ?? []
  for (const column of content.columns ?? []) {
    if (!plans.some((plan) => plan.features.some((feature) => column.match.test(feature)))) problems.push(`${slug}: no plan has the column "${column.label}"`)
  }
  // "10 to 250 GB, NVMe storage": the ends of the range are the values of the column with the same name.
  for (const [value, label] of content.facts ?? []) {
    const column = content.columns?.find((entry) => entry.label.toLowerCase() === label.toLowerCase() || (label.endsWith('accounts') && entry.label === 'Accounts') || (label.endsWith(' apps') && entry.label === 'Apps' && !label.startsWith('and')) || (label.endsWith('memory') && entry.label === 'Memory') || (label === 'monthly traffic' && entry.label === 'Traffic'))
    if (typeof value === 'string' || !column || (label === 'email accounts' && column.label !== 'Email accounts')) continue
    const found = new Set(plans.flatMap((plan) => plan.features.flatMap((feature) => feature.match(column.match)?.[1] ?? [])))
    const unit = value[1]?.match(/ [GMT]B$/)?.[0] ?? ''
    const from = /[GMT]B$/.test(value[0]) ? value[0] : `${value[0]}${unit}`
    for (const end of [from, value[1] ?? 'Unlimited']) if (!found.has(end) && !(end === 'Unlimited' && found.has('No'))) problems.push(`${slug}: "${label}" says ${end}, the plans say ${[...found].join(', ')}`)
  }
}

if (problems.length) {
  console.error(problems.slice(0, 60).join('\n'))
  throw new Error(`${problems.length} problems in the texts of the service pages`)
}
console.log(`Service pages: ${texts.length} texts in ${SUPPORTED_LOCALES.length - 1} languages, facts match the plans.`)
