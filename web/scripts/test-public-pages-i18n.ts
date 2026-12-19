// Public pages localization checks (copy of the Next.js scripts/test-public-pages-i18n.ts).
import { SUPPORTED_LOCALES } from '../src/lib/locales'
import { publicPagesCopy, roadmapAriaCopy, supportRows } from '../src/lib/public-pages-i18n'

function expect(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const english = publicPagesCopy('en')
const french = publicPagesCopy('fr')

for (const locale of SUPPORTED_LOCALES) {
  const aria = roadmapAriaCopy(locale)
  expect(aria.services.length > 0, `Missing roadmap labels for ${locale}`)
}

for (const key of [
  'responseBody',
  'emailBody',
  'liveChatBody',
  'incidentsBody',
  'checklist',
  'slaTitle',
  'infrastructureCertification',
  'slaMarketingClarification',
  'slaStatusClarification',
] as const) {
  expect(french[key] !== english[key], `French ${key} must not fall back to English`)
}

expect(french.emailBody.includes('support@kmerhosting.com'), 'French support email must be preserved')
expect(french.incidentsBody.includes('status.kmerhosting.com'), 'French status URL must be preserved')

const frenchRows = supportRows('fr')
expect(frenchRows.requestChecklist[3]?.[0] === 'N’envoyez pas de secrets', 'French secret-handling warning must be localized')
expect(frenchRows.requestChecklist[3]?.[1].includes('CVV'), 'French secret-handling warning must preserve CVV guidance')

console.log(`Validated public-page localization for ${SUPPORTED_LOCALES.length} locales.`)
