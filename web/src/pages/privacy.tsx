import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { privacyEffectiveDate, privacySections } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = { title: 'Privacy Policy', description: 'How KmerHosting handles personal information.', alternates: { canonical: 'https://kmerhosting.com/privacy' }, openGraph: { title: 'Privacy Policy', description: 'How KmerHosting handles personal information.', url: 'https://kmerhosting.com/privacy', type: 'website' } }

export default function PrivacyPage() { return <LegalPolicyPage policy="privacy" eyebrow="PRIVACY" title="Privacy Policy" description="How KmerHosting collects, uses, protects and retains personal information." effectiveDate={privacyEffectiveDate} sections={privacySections} links={{ mobile: '/account-deletion' }} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('privacy'))
}
