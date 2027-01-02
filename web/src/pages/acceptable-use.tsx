import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { acceptableUseEffectiveDate, acceptableUseSections } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const description = 'What is allowed and what is not on KmerHosting services, and what happens when a rule is broken.'
const baseMetadata: Metadata = { title: 'Acceptable Use Policy', description, alternates: { canonical: 'https://kmerhosting.com/acceptable-use' }, openGraph: { title: 'Acceptable Use Policy', description, url: 'https://kmerhosting.com/acceptable-use', type: 'website' } }

export default function AcceptableUsePage() { return <LegalPolicyPage policy="acceptableUse" eyebrow="ACCEPTABLE USE" title="Acceptable Use Policy" description={description} effectiveDate={acceptableUseEffectiveDate} sections={acceptableUseSections} links={{ enforcement: '/terms#suspension', report: '/abuse' }} contact={false} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('acceptableUse'))
}
