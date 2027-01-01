// Texts of the privacy card and dialogs, for the pages built on the server. The browser reads the
// same files from /consent/<language>.json (scripts/build.ts copies them).
import type { KmerLocale } from '@/lib/locales'
import english from '@/lib/i18n/consent/en.json'

const files = import.meta.glob<{ default: typeof english }>('./i18n/consent/*.json', { eager: true })

export function consentTexts(locale: KmerLocale): typeof english {
  return files[`./i18n/consent/${locale}.json`]?.default ?? english
}
