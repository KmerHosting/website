import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Column, Grid } from '@/carbon'
import { PartnerForm } from '@/components/sections/islands'
import { partnersCopy } from '@/lib/partners-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Apply to the Partner Program',
  description: 'Apply to become an official KmerHosting partner. It takes about five minutes and we answer within five business days.',
  alternates: { canonical: 'https://kmerhosting.com/partners/apply' },
}

export default function PartnerApplyPage() {
  const locale = requestLocale()
  const copy = partnersCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`

  return (
    <main id="main-content" class="page-main partners-page partners-apply">
      <section data-kh-zone="partners-apply.hero" class="partners-apply__hero" aria-labelledby="partners-apply-title">
        <Grid>
          <Column sm={4} md={8} lg={11}>
            <p class="eyebrow"><a href={`${prefix}/partners`}>{copy.eyebrow}</a></p>
            <h1 id="partners-apply-title" class="catalog-detail__title">{copy.applyTitle}</h1>
            <p class="catalog-detail__subtitle">{copy.applyIntro}</p>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="partners-apply.form" class="section partners-apply__section">
        <PartnerForm locale={locale} privacyHref={`${prefix}/privacy`} partnersHref={`${prefix}/partners`} />
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = partnersCopy(locale as never); return pageSeo(locale, copy.applyTitle, copy.applyIntro) })
}
