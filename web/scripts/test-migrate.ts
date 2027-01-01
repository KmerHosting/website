// The migration page and the privacy choices: every text in every language.
import { readFileSync } from 'node:fs'
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import migrate from '../src/lib/i18n/migrate.json'

const read = (locale: string) => JSON.parse(readFileSync(new URL(`../src/lib/i18n/consent/${locale}.json`, import.meta.url), 'utf8')) as Record<string, string>
const problems: string[] = []
function compare(name: string, locale: string, english: Record<string, string>, table: Record<string, string> = {}) {
  for (const [key, text] of Object.entries(english)) {
    if (!table[key]?.trim()) problems.push(`${name} ${locale}: ${key} is missing`)
    for (const mark of text.match(/\{\w+\}/g) ?? []) if (!table[key]?.includes(mark)) problems.push(`${name} ${locale}: ${key} lost ${mark}`)
  }
  for (const key of Object.keys(table)) if (!(key in english)) problems.push(`${name} ${locale}: unknown key ${key}`)
}
for (const locale of SUPPORTED_LOCALES) {
  compare('migrate', locale, migrate.en, (migrate as Record<string, Record<string, string>>)[locale])
  compare('consent', locale, read('en'), read(locale))
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Migration and privacy texts check passed in ${SUPPORTED_LOCALES.length} languages.`)
