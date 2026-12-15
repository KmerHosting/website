import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { island } from '@/island'
import { localizedMetadata } from '@/lib/seo-metadata'
import faqLabels from '@/lib/i18n/faq-labels.json'
import faqTranslations from '@/lib/i18n/faq.json'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import { FaqExplorer, type FaqGroup } from '@/components/faq-explorer'
import { faqGroups } from '@/lib/faq-content'

const FaqExplorerIsland = island('FaqExplorer', FaqExplorer)

const faqText = {
  en: {
    searchLabel: 'Search questions', searchPlaceholder: 'Search questions, e.g. refund, cPanel, renewal',
    categories: 'Topics', noResults: 'No question matches your search.', clearSearch: 'Clear search',
    stillTitle: 'Still have a question?', stillText: 'Our team answers account and service questions by email and live chat.', contactSupport: 'Contact support',
  },
  fr: {
    searchLabel: 'Rechercher une question', searchPlaceholder: 'Rechercher, par ex. remboursement, cPanel, renouvellement',
    categories: 'Sujets', noResults: 'Aucune question ne correspond à votre recherche.', clearSearch: 'Effacer la recherche',
    stillTitle: 'Une autre question ?', stillText: 'Notre équipe répond aux questions sur votre compte et vos services par e-mail et chat.', contactSupport: 'Contacter le support',
  },
} as const

export default function FaqPage() {
  const locale = requestLocale()
  const copy = publicPagesCopy(locale)
  const text = locale === 'fr' ? faqText.fr : { ...faqText.en, ...((faqLabels as Record<string, Partial<typeof faqText.en>>)[locale] ?? {}) }
  const prefix = locale === 'en' ? '' : `/${locale}`
  // Questions are written in English; a locale table replaces them where a translation exists.
  const localized = applyOverlay(faqGroups, (faqTranslations as Record<string, Overlay>)[locale])
  const groups: FaqGroup[] = localized.map((group, index) => ({
    ...group,
    items: group.items.map(([question, answer]) => [question, answer] as const),
    id: faqGroups[index].title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  }))
  const faqData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: groups.flatMap((group) => group.items.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    }))),
  }
  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'KmerHosting', item: `https://kmerhosting.com${prefix}/` },
      { '@type': 'ListItem', position: 2, name: copy.faqTitle, item: `https://kmerhosting.com${prefix}/faq` },
    ],
  }
  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(faqData)} />
      <script type="application/ld+json" innerHTML={JSON.stringify(breadcrumbData)} />
      <FaqExplorerIsland
        groups={groups}
        labels={{
          title: copy.faqTitle,
          subtitle: copy.faqSubtitle,
          ...text,
          links: [
            { label: copy.supportPolicy, href: `${prefix}/support` },
            { label: copy.slaAvailability, href: `${prefix}/sla` },
            { label: copy.infrastructure, href: `${prefix}/infrastructure` },
          ],
          supportHref: `${prefix}/support`,
        }}
      />
    </main>
  )
}

// Metadata of the Next.js app/faq/layout.tsx.
export function meta(): Metadata {
  return localizedMetadata(
    {
      title: 'FAQ',
      description: 'Answers about KmerHosting Shared Hosting, Reseller Hosting, VPS Hosting (LXC), Database Hosting, domains, Email Hosting, billing, renewals and account management.',
      robots: { index: true, follow: true },
    },
    (locale) => {
      const copy = publicPagesCopy(locale)
      return locale === 'en' ? { title: copy.faqTitle } : { title: copy.faqTitle, description: copy.faqSubtitle }
    },
  )
}
