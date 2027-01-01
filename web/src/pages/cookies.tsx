import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { cookiesSections, privacyEffectiveDate } from '@/lib/legal-policies'
import cookies from '@/lib/i18n/legal/cookies-en.json'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = { title: 'Cookie Policy', description: cookies.description, alternates: { canonical: 'https://kmerhosting.com/cookies' }, openGraph: { title: 'Cookie Policy', description: cookies.description, url: 'https://kmerhosting.com/cookies', type: 'website' } }

export default function CookiesPage() { return <LegalPolicyPage policy="cookies" eyebrow="COOKIES" title="Cookie Policy" description={cookies.description} effectiveDate={privacyEffectiveDate} sections={cookiesSections} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('cookies'))
}
