import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { cookiesSections, legalEffectiveDate } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = { title: 'Cookie Policy', description: 'The essential cookies and browser storage used by KmerHosting.', alternates: { canonical: 'https://kmerhosting.com/cookies' }, openGraph: { title: 'Cookie Policy', description: 'The essential cookies and browser storage used by KmerHosting.', url: 'https://kmerhosting.com/cookies', type: 'website' } }

export default function CookiesPage() { return <LegalPolicyPage policy="cookies" eyebrow="COOKIES" title="Cookie Policy" description="The essential cookies and browser storage used to operate KmerHosting websites and services." effectiveDate={legalEffectiveDate} sections={cookiesSections} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('cookies'))
}
