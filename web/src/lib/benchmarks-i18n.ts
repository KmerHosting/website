import { normalizeLocale } from '@/lib/locales'
import translations from './i18n/benchmarks.json'

// Texts of /benchmarks: every language has its own entry, with English as the fallback of each text.
export type BenchmarksCopy = {
  metaTitle: string
  metaDescription: string
  /** Heading, and the label of the links to the page. */
  title: string
  intro: string
  /** `{date}` is replaced with the day of the check. */
  checked: string
  plans: string
  seeSpeeds: string
  summaryTitle: string
  summary: Array<[string, string]>
  priceTitle: string
  priceIntro: string
  provider: string
  storage: string
  traffic: string
  price: string
  unlimited: string
  includedTitle: string
  includedIntro: string
  availability: string
  ipv4: string
  server: string
  dedicated: string
  shared: string
  container: string
  machine: string
  measuredTitle: string
  measuredIntro: string
  test: string
  median: string
  range: string
  /** Processor, random read, random write, sequential read, sequential write, download, upload. */
  tests: string[]
  methodTitle: string
  method: Array<[string, string]>
  commandsTitle: string
  commandsIntro: string
  sourcesTitle: string
  sourcesIntro: string
}

export function benchmarksCopy(locale: string): BenchmarksCopy {
  const all = translations as unknown as Record<string, Partial<BenchmarksCopy>>
  return { ...all.en, ...all[normalizeLocale(locale) || 'en'] } as BenchmarksCopy
}
