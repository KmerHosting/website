// The Acceptable Use Policy: every language has the same structure as the English text, and the links to it have a text.
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import legalFrench from '../src/lib/i18n/legal-fr.json'
import { legalByLocale } from '../src/lib/i18n/legal'
import { acceptableUseSections } from '../src/lib/legal-policies'

type Section = { id: string; title: string; paragraphs?: string[]; bullets?: string[]; after?: string[]; link?: string }
type Policy = { title?: string; description?: string; sections: Section[] }

const problems: string[] = []
const shape = (section: Section) => [section.id, section.paragraphs?.length ?? 0, section.bullets?.length ?? 0, section.after?.length ?? 0, section.link ? 1 : 0].join(' ')
const texts = (section: Section) => [section.title, ...(section.paragraphs ?? []), ...(section.bullets ?? []), ...(section.after ?? []), ...(section.link ? [section.link] : [])]
const english = new Set(acceptableUseSections.flatMap(texts))
const expected = acceptableUseSections.map(shape)
const keep = ['Shared Hosting', 'Reseller Hosting', 'VPS Hosting (LXC)', 'Free VPS', 'Database Hosting', 'Email Hosting', 'MTProxy', 'Telegram', 'support@kmerhosting.com']

for (const locale of SUPPORTED_LOCALES.filter((code) => code !== 'en')) {
  const table = (locale === 'fr' ? legalFrench : legalByLocale[locale]) as unknown as Record<string, Policy>
  const policy = table?.acceptableUse
  if (!policy?.title?.trim() || !policy.description?.trim()) { problems.push(`${locale}: no title or description`); continue }
  const got = policy.sections.map(shape)
  if (JSON.stringify(got) !== JSON.stringify(expected)) problems.push(`${locale}: structure is ${JSON.stringify(got)}, not ${JSON.stringify(expected)}`)
  policy.sections.forEach((section, index) => {
    const source = acceptableUseSections[index]
    const sourceTexts = source ? texts(source) : []
    texts(section).forEach((text, line) => {
      if (!text.trim()) problems.push(`${locale}: empty text in ${section.id}`)
      if (english.has(text)) problems.push(`${locale}: English text in ${section.id}: ${text}`)
      for (const name of keep) if (sourceTexts[line]?.includes(name) && !text.includes(name)) problems.push(`${locale}: ${section.id} lost ${name}`)
    })
  })
  for (const [name, id] of [['terms', 'agreement'], ['terms', 'acceptable-use'], ['refund', 'exclusions']] as const) {
    if (!table[name]?.sections.find((section) => section.id === id)?.link) problems.push(`${locale}: ${name} ${id} has no link text`)
  }
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Acceptable Use Policy: ${expected.length} sections, same structure in ${SUPPORTED_LOCALES.length} languages.`)
