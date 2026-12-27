import type { Metadata } from '@/seo/metadata'
import { policySeo, LegalPolicyPage, type PolicySection } from '@/components/legal-policy-page'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Trademark Guidelines',
  description: 'Rules for using the KmerHosting name, logo and related brand assets.',
  alternates: { canonical: 'https://kmerhosting.com/trademark-guidelines' },
  openGraph: {
    title: 'Trademark Guidelines',
    description: 'Rules for using the KmerHosting name, logo and related brand assets.',
    url: 'https://kmerhosting.com/trademark-guidelines',
    type: 'website',
  },
}

const sections: PolicySection[] = [
  {
    id: 'ownership',
    title: '1. Ownership',
    paragraphs: [
      'The KmerHosting name, KmerHosting logo and related brand assets are trademarks or other intellectual property of KmerHosting. These guidelines grant only the limited permission described below and do not transfer ownership of any KmerHosting brand asset.',
      'Do not use a registration symbol such as ® for KmerHosting unless KmerHosting has expressly confirmed that the relevant mark is registered in the applicable jurisdiction.',
    ],
  },
  {
    id: 'permitted-use',
    title: '2. Uses generally allowed',
    paragraphs: [
      'You may use the KmerHosting name and official logo to accurately refer to KmerHosting, its products, services, integrations or compatibility, including in articles, videos, tutorials, reviews, presentations, directories and links to KmerHosting services.',
      'Your use must be factual, proportionate and clearly secondary to your own brand or content. The KmerHosting logo must not be presented in a way that could reasonably make people believe your product, company, event, website or content is operated by KmerHosting.',
    ],
  },
  {
    id: 'logo-rules',
    title: '3. Logo rules',
    bullets: [
      'Use only official KmerHosting logo files supplied by KmerHosting.',
      'Do not distort, stretch, rotate, crop, redraw, recolour or otherwise modify the logo, except by choosing an official light or dark variant supplied by KmerHosting.',
      'Keep enough clear space around the logo so that it remains visually distinct from nearby text, logos and interface elements.',
      'Do not combine the KmerHosting logo with another logo, symbol or wordmark to create a new logo.',
      'Do not use the KmerHosting logo as the most prominent branding on a page, product or marketing material unless KmerHosting has expressly authorized that use.',
      'Do not use the logo in a misleading, unlawful, deceptive, defamatory or abusive context.',
    ],
  },
  {
    id: 'no-endorsement',
    title: '4. No implied endorsement or partnership',
    paragraphs: [
      'Using the KmerHosting name or logo does not allow you to state or imply that KmerHosting sponsors, endorses, certifies, approves, invests in, operates or is affiliated with you unless KmerHosting has expressly authorized that relationship.',
      'Terms such as “partner”, “official”, “certified”, “approved by KmerHosting”, “powered by KmerHosting” or similar claims should only be used when they accurately describe an authorized relationship.',
    ],
  },
  {
    id: 'names-domains',
    title: '5. Product names, company names, usernames and domains',
    bullets: [
      'Do not use KmerHosting or a confusingly similar name as your company, product, service, application, package, plugin, marketplace listing or project name without permission.',
      'Do not register or use a domain name, social-media username or account name that could reasonably be mistaken for an official KmerHosting property.',
      'Descriptive references are acceptable when they make the relationship clear, for example “Integration for KmerHosting” rather than a name that appears to be an official KmerHosting product.',
    ],
  },
  {
    id: 'screenshots',
    title: '6. Screenshots and product references',
    paragraphs: [
      'You may use reasonable screenshots of public KmerHosting pages, documentation or interfaces for commentary, education, reviews or accurate product explanation, provided you do not expose personal information, credentials, private customer data or confidential material.',
      'Screenshots should not be edited in a way that misrepresents KmerHosting functionality, pricing, security, availability or statements.',
    ],
  },
  {
    id: 'official-assets',
    title: '7. Official logo assets',
    paragraphs: [
      'Use the official KmerHosting logo assets published by KmerHosting. The standard logo is available at https://kmerhosting.com/brand/logo-blue-transparent.png and the white-on-dark variant is available at https://kmerhosting.com/brand/logo-white-transparent.png.',
      'If you need another format, resolution, colour treatment or a use not covered by these guidelines, request approval before creating your own version.',
    ],
  },
  {
    id: 'permission',
    title: '8. Permission requests',
    paragraphs: [
      'For uses not clearly covered by these guidelines, contact hello@kmerhosting.com before using the KmerHosting name or logo. Include where the mark will appear, the intended audience, the context of use and a draft or screenshot when available.',
    ],
  },
  {
    id: 'changes-enforcement',
    title: '9. Changes and misuse',
    paragraphs: [
      'KmerHosting may update these guidelines as its brand and services evolve. If a use creates confusion, misrepresents KmerHosting or otherwise falls outside these guidelines, KmerHosting may ask that the use be corrected or stopped.',
      'These guidelines do not limit rights or permissions that may exist under applicable law, and they do not create a partnership, agency, franchise or other commercial relationship.',
    ],
  },
]

export default function TrademarkGuidelinesPage() {
  return (
    <LegalPolicyPage policy="trademark"
      eyebrow="BRAND"
      title="Trademark Guidelines"
      description="How third parties may refer to KmerHosting and use the KmerHosting name, logo and related brand assets."
      effectiveDate="September 6, 2026"
      sections={sections}
    />
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, policySeo('trademark'))
}
