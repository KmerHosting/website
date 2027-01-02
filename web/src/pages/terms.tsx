import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { termsEffectiveDate, termsSections } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = { title: 'Terms of Service', description: 'The terms that apply to KmerHosting websites, accounts and services.', alternates: { canonical: 'https://kmerhosting.com/terms' }, openGraph: { title: 'Terms of Service', description: 'The terms that apply to KmerHosting websites, accounts and services.', url: 'https://kmerhosting.com/terms', type: 'website' } }

export default function TermsPage() { return <LegalPolicyPage policy="terms" eyebrow="TERMS" title="Terms of Service" description="The rules that apply when you use KmerHosting websites, accounts and services." effectiveDate={termsEffectiveDate} sections={termsSections} links={{ agreement: '/acceptable-use', 'acceptable-use': '/acceptable-use' }} /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('terms'))
}
