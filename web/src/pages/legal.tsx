import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { legalIndexCard } from '@/lib/legal-index-i18n'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import { Document } from '@/carbon/icons'
import { ClickableTile, Column, Grid, Layer } from '@/carbon'
import { legalEffectiveDate } from '@/lib/legal-policies'
import { policySeo } from '@/components/legal-policy-page'
import cookies from '@/lib/i18n/legal/cookies-en.json'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Legal policies',
  description: 'KmerHosting privacy, terms, acceptable use, refund, cookie, AI usage, trademark, third-party notices and service-level policies.',
  alternates: { canonical: 'https://kmerhosting.com/legal' },
}

const policies = [
  { title: 'Privacy', description: 'How KmerHosting collects, uses, protects and retains personal information.', href: '/privacy' },
  { title: 'Terms', description: 'The rules that apply when you use KmerHosting websites, accounts and services.', href: '/terms' },
  { title: 'Acceptable Use Policy', description: 'What is allowed and what is not on KmerHosting services, and what happens when a rule is broken.', href: '/acceptable-use' },
  { title: 'Refund', description: 'Automatic account-credit restoration for failed service payments, the 30-day Shared Hosting guarantee, and external refund options.', href: '/refund' },
  { title: 'SLA & Availability', description: 'The 99.5% monthly availability target, maintenance rules and service credits.', href: '/sla' },
  { title: 'Cookies', description: cookies.description, href: '/cookies' },
  { title: 'AI Usage', description: 'Safeguards and responsibilities for KmerHosting AI-assisted features.', href: '/ai-usage' },
  { title: 'Trademark Guidelines', description: 'How third parties may use the KmerHosting name, logo and related brand assets.', href: '/trademark-guidelines' },
  { title: 'Third-Party Trademarks & Notices', description: 'Ownership, attribution and non-affiliation notices for third-party brands, logos and copyrighted material.', href: '/third-party-notices' },
]

export default function LegalIndexPage() {
  const locale = requestLocale()
  const copy = publicPagesCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  return (
    <main id="main-content" class="page-main legal-page">
      <section data-kh-zone="legal.hero" class="catalog-detail__hero" aria-labelledby="legal-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            
            <h1 id="legal-title" class="catalog-detail__title">{copy.legalTitle}</h1>
            <p class="catalog-detail__subtitle">{copy.legalIntro}</p>
            <p class="legal-policy-page__date">{copy.effectiveDate}: {legalEffectiveDate}</p>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="policies" class="section legal-page__body" aria-labelledby="policies-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <h2 id="policies-title" class="section__title">{copy.policiesNotices}</h2>
            <p class="section__subtitle">{copy.policiesIntro}</p>
            <Layer>
              <div class="legal-page__policies">
                <For each={policies.map((entry, index) => ({ ...entry, ...legalIndexCard(locale, index, entry), ...(entry.href === '/cookies' ? { description: policySeo('cookies')(locale)?.description ?? entry.description } : {}) }))}>{(policy) => (
                  <ClickableTile href={`${prefix}${policy.href}`} class="legal-page__policy-tile">
                    <h3>{policy.title}</h3>
                    <p>{policy.description}</p>
                    <Document size={20} aria-hidden="true" />
                  </ClickableTile>
                )}</For>
              </div>
            </Layer>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = publicPagesCopy(locale); return pageSeo(locale, copy.legalTitle, copy.legalIntro) })
}
