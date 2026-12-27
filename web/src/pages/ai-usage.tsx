import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage } from '@/components/legal-policy-page'
import { aiUsageSections, legalEffectiveDate } from '@/lib/legal-policies'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = { title: 'AI Usage Policy', description: 'Safeguards and responsibilities for KmerHosting AI-assisted features.', alternates: { canonical: 'https://kmerhosting.com/ai-usage' }, openGraph: { title: 'AI Usage Policy', description: 'Safeguards and responsibilities for KmerHosting AI-assisted features.', url: 'https://kmerhosting.com/ai-usage', type: 'website' } }

export default function AiUsagePage() { return <LegalPolicyPage policy="aiUsage" eyebrow="AI USAGE" title="AI Usage Policy" description="Safeguards and responsibilities for KmerHosting AI-assisted features." effectiveDate={legalEffectiveDate} sections={aiUsageSections} contactEmail="support@kmerhosting.com" /> }

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('aiUsage'))
}
