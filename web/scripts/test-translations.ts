// Fails when a built page still shows an English sentence in another language. Run it after the build.
// Technical words, plan names and brands stay in English on purpose: they are listed below.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { SUPPORTED_LOCALES } from '../src/lib/locales'

const root = join(import.meta.dir, '../dist/_pages')
const nonLatin = new Set(['zh-Hans', 'zh-Hant', 'ar', 'hi', 'bn', 'ja', 'ru', 'ko', 'ur', 'fa', 'pa', 'gu', 'mr', 'te', 'ta'])
// Lowercase words a text may keep in a language with another script.
const keywords = new Set(['snapshot', 'snapshots', 'inode', 'inodes', 'and', 'events', 'sysbench', 'npm', 'pip', 'cron', 'job'])
const kept = [/^HPE and AMD EPYC$/, /P\.O\. Box/, /^(Internal Server Error|Not Found|Service Unavailable)/, /^X \(Twitter\)$/, /^(kh-campaign-hidden:\*|kmerhosting-website-theme)$/]

function texts(file: string) {
  const html = readFileSync(file, 'utf8')
    .replace(/<(script|style|code|pre|svg)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
  const found = new Set<string>()
  for (const [, value] of html.matchAll(/\s(?:aria-label|title|alt|placeholder)="([^"]*)"/g)) found.add(value)
  for (const [, value] of html.matchAll(/<meta (?:name|property)="(?:og:|twitter:)?(?:title|description)" content="([^"]*)"/g)) found.add(value)
  for (const value of html.split(/<[^>]*>/)) found.add(value)
  return new Set([...found].map((value) => value.replace(/\s+/g, ' ').trim()).filter((value) => /[a-z]{3}/.test(value)))
}

const plain = (text: string) => text.replace(/\S+@\S+|https?:\S+|\S*\.(com|org|net|dev|cm|io|js|pro)\b/g, ' ')

const problems: string[] = []
const pages = readdirSync(join(root, 'en'), { recursive: true }).map(String).filter((file) => file.endsWith('.html'))
for (const page of pages) {
  const english = texts(join(root, 'en', page))
  for (const locale of SUPPORTED_LOCALES) {
    if (locale === 'en') continue
    for (const text of texts(join(root, locale, page))) {
      // Release notes are written in English.
      if (page.startsWith('changelog') && /\(#\d+\)/.test(text)) continue
      if (kept.some((pattern) => pattern.test(text))) continue
      const words = plain(text).match(/\b[a-z]{3,}\b/g)?.filter((word) => !keywords.has(word)) ?? []
      const wrong = nonLatin.has(locale) ? words.length > 0 && !/[^\u0000-\u024f\u2000-\u2fff]/.test(text) : words.length >= 3 && english.has(text)
      if (wrong) problems.push(`${locale} ${relative('.', page)}: ${text.slice(0, 140)}`)
      if (locale === 'fr' && /, instantanés|instantanés? (de|du) (serveur|VPS|disque)/i.test(text)) problems.push(`fr ${page}: write "snapshot", not "instantané"`)
    }
  }
}

if (problems.length) {
  console.error([...new Set(problems)].slice(0, 80).join('\n'))
  throw new Error(`${problems.length} texts are still in English`)
}
console.log(`Translations: ${pages.length} pages checked in ${SUPPORTED_LOCALES.length - 1} languages.`)
