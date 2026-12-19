import type { KmerLocale } from '@/lib/locales'
import type { CatalogItem } from '@/lib/catalog'
import catalogFr from '@/lib/i18n/catalog-fr.json'
import catalog_es from '@/lib/i18n/catalog/es.json'
import catalog_pt from '@/lib/i18n/catalog/pt.json'
import catalog_de from '@/lib/i18n/catalog/de.json'
import catalog_zh_Hans from '@/lib/i18n/catalog/zh-Hans.json'
import catalog_zh_Hant from '@/lib/i18n/catalog/zh-Hant.json'
import catalog_ar from '@/lib/i18n/catalog/ar.json'
import catalog_hi from '@/lib/i18n/catalog/hi.json'
import catalog_bn from '@/lib/i18n/catalog/bn.json'
import catalog_id from '@/lib/i18n/catalog/id.json'
import catalog_ja from '@/lib/i18n/catalog/ja.json'
import catalog_ru from '@/lib/i18n/catalog/ru.json'
import catalog_it from '@/lib/i18n/catalog/it.json'
import catalog_ko from '@/lib/i18n/catalog/ko.json'
import catalog_tr from '@/lib/i18n/catalog/tr.json'
import catalog_vi from '@/lib/i18n/catalog/vi.json'
import catalog_ur from '@/lib/i18n/catalog/ur.json'
import catalog_nl from '@/lib/i18n/catalog/nl.json'
import catalog_pl from '@/lib/i18n/catalog/pl.json'
import catalog_fa from '@/lib/i18n/catalog/fa.json'
import catalog_pa from '@/lib/i18n/catalog/pa.json'
import catalog_gu from '@/lib/i18n/catalog/gu.json'
import catalog_mr from '@/lib/i18n/catalog/mr.json'
import catalog_te from '@/lib/i18n/catalog/te.json'
import catalog_ta from '@/lib/i18n/catalog/ta.json'

// Catalog texts are written in English in lib/catalog.ts. A locale table maps each English text
// to its translation; numeric variants ("15 email accounts", "25 GB NVMe SSD storage") use patterns.
type CatalogTranslation = { exact: Record<string, string>; patterns: Array<[RegExp, string]>; tidy?: (text: string) => string }

const frenchUnits = (text: string) =>
  text
    .replace(/(\d),(\d{3})/g, '$1 $2')
    .replace(/(\d)\.(\d+) \$/g, '$1,$2 $')
    .replace(/(\d) ?TB\b/g,'$1 To')
    .replace(/(\d) ?GB\b/g, '$1 Go')
    .replace(/(\d) ?MB\b/g, '$1 Mo')

const translations: Partial<Record<KmerLocale, CatalogTranslation>> = {
  fr: {
    exact: catalogFr,
    tidy: frenchUnits,
    patterns: [
      [/^\$([\d.]+) renewal$/, 'Renouvellement $1 $'],
      [/^\$([\d.]+) transfer$/, 'Transfert $1 $'],
      [/^(\d+) mailboxes$/, '$1 boîtes mail'],
      [/^([\d.]+ [MG]B) per mailbox$/, '$1 par boîte'],
      [/^(\d+) managed domains$/, '$1 domaines gérés'],
      [/^1 year$/, '1 an'],
      [/^(\d+) years$/, '$1 ans'],
      [/^(\d+) vCPU AMD EPYC$/, '$1 vCPU AMD EPYC'],
      [/^(\d+ [MG]B) DDR4 RAM$/, '$1 de RAM DDR4'],
      [/^(\d+ GB) NVMe-backed SSD$/, '$1 SSD sur NVMe'],
      [/^(\d+ TB) traffic$/, '$1 de trafic'],
      [/^(\d+) extra ports \(TCP\/UDP\)$/, '$1 ports supplémentaires (TCP/UDP)'],
      [/^1 snapshot$/, '1 snapshot'],
      [/^(\d+) snapshots$/, '$1 snapshots'],
      [/^(\d+ GB) NVMe SSD storage$/, '$1 de stockage SSD NVMe'],
      [/^(\d+ GB) NVMe storage$/, '$1 de stockage NVMe'],
      [/^(\d+ GB) NVMe$/, '$1 NVMe'],
      [/^(\d+) email accounts$/, '$1 comptes e-mail'],
      [/^(\d+) DirectAdmin accounts$/, '$1 comptes DirectAdmin'],
      [/^(\d+) databases$/, '$1 bases de données'],
      [/^(\d+) FTP accounts$/, '$1 comptes FTP'],
      [/^(\d+) websites$/, '$1 sites web'],
      [/^(~?[\d.]+ [GT]B) monthly bandwidth$/, '$1 de bande passante mensuelle'],
      [/^([\d,]+) inodes$/, '$1 inodes'],
      [/^(\d+) subdomains$/, '$1 sous-domaines'],
      [/^(\d+) domain pointers$/, '$1 pointeurs de domaine'],
      [/^(\d+) email forwarders$/, '$1 redirections e-mail'],
      [/^(\d+) mailing lists$/, '$1 listes de diffusion'],
      [/^(\d+) autoresponders$/, '$1 répondeurs automatiques'],
      [/^(\d+) (PHP|Node\.js|Python|Laravel|Node\.js\/Python) apps$/, '$1 applications $2'],
    ],
  },
}

type CatalogFile = { exact: Record<string, string>; patterns: Record<string, string> }

// Other languages: one file per locale (lib/i18n/catalog/<locale>.json) with the exact texts and the numeric
// patterns. "$1" in a pattern is the first captured value; "$$1" prints a dollar sign before it.
const fromFile = ({ exact, patterns }: CatalogFile): CatalogTranslation => ({
  exact,
  patterns: Object.entries(patterns).map(([source, template]) => [new RegExp(source), template] as [RegExp, string]),
  tidy: undefined,
})

const otherLocales: Partial<Record<KmerLocale, CatalogFile>> = {
  'es': catalog_es,
  'pt': catalog_pt,
  'de': catalog_de,
  'zh-Hans': catalog_zh_Hans, 'zh-Hant': catalog_zh_Hant,
  'ar': catalog_ar,
  'hi': catalog_hi,
  'bn': catalog_bn,
  'id': catalog_id,
  'ja': catalog_ja,
  'ru': catalog_ru,
  'it': catalog_it,
  'ko': catalog_ko,
  'tr': catalog_tr,
  'vi': catalog_vi,
  'ur': catalog_ur,
  'nl': catalog_nl,
  'pl': catalog_pl,
  'fa': catalog_fa,
  'pa': catalog_pa,
  'gu': catalog_gu,
  'mr': catalog_mr,
  'te': catalog_te,
  'ta': catalog_ta,
}

for (const [locale, file] of Object.entries(otherLocales)) translations[locale as KmerLocale] = fromFile(file as CatalogFile)

const fillTemplate = (template: string, match: RegExpMatchArray) => template.replace(/\$(\d)/g, (_, index) => match[Number(index)] ?? '')

export function translateCatalogText(locale: KmerLocale, text: string): string {
  const table = translations[locale]
  if (!table) return text
  const exact = table.exact[text]
  if (exact) return exact
  for (const [pattern, replacement] of table.patterns) {
    const match = text.match(pattern)
    if (match) return (table.tidy ?? ((value: string) => value))(locale === 'fr' ? text.replace(pattern, replacement) : fillTemplate(replacement, match))
  }
  return text
}

// Keys that hold identifiers, links or prices rather than text shown to readers.
const untranslatedKeys = new Set(['slug', 'serviceSlug', 'category', 'href', 'price', 'priceValue', 'cadence', 'status', 'pricingCategory', 'externalUrl', 'name'])

function localizeValue<T>(locale: KmerLocale, value: T, key = ''): T {
  if (typeof value === 'string') return (untranslatedKeys.has(key) ? value : translateCatalogText(locale, value)) as T
  if (Array.isArray(value)) return value.map((entry) => localizeValue(locale, entry, key)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([entryKey, entry]) => [entryKey, localizeValue(locale, entry, entryKey)])) as T
  }
  return value
}

// Same as localizeCatalogItem for any catalog fragment, such as one pricing group.
export function localizeCatalogValue<T>(value: T, locale: KmerLocale): T {
  return translations[locale] ? localizeValue(locale, value) : value
}

export function localizeCatalogItem(item: CatalogItem, locale: KmerLocale): CatalogItem {
  return translations[locale] ? localizeValue(locale, item) : item
}
