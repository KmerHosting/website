import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Column, Grid } from '@/carbon'
import { AffiliateForm } from '@/components/sections/islands'
import { affiliatesCopy } from '@/lib/affiliates-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Apply to the Affiliate program',
  description: 'Apply to promote KmerHosting and earn 20% recurring commission for 12 months. We answer within five business days.',
  alternates: { canonical: 'https://kmerhosting.com/affiliates/apply' },
}

export default function AffiliateApplyPage() {
  const locale = requestLocale()
  const copy = affiliatesCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`

  return (
    <main id="main-content" class="page-main partners-page partners-apply">
      <section data-kh-zone="affiliates-apply.hero" class="partners-apply__hero" aria-labelledby="affiliates-apply-title">
        <Grid>
          <Column sm={4} md={8} lg={11}>
            <p class="eyebrow"><a href={`${prefix}/affiliates`}>{copy.eyebrow}</a></p>
            <h1 id="affiliates-apply-title" class="catalog-detail__title">{copy.apply.title}</h1>
            <p class="catalog-detail__subtitle">{copy.apply.intro}</p>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="affiliates-apply.form" class="section partners-apply__section">
        <AffiliateForm locale={locale} privacyHref={`${prefix}/privacy`} backHref={`${prefix}/affiliates`} />
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = affiliatesCopy(locale as never); return pageSeo(locale, copy.apply.title, copy.apply.intro) })
}
