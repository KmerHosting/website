import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Column, Grid, Link } from '@/carbon'
import { island } from '@/island'
import { AbuseReportForm } from '@/components/abuse-report-form'
import { localizedHref } from '@/components/localized-href'
import { policySeo } from '@/components/legal-policy-page'
import { abuseCopy, abuseEnglish } from '@/lib/abuse-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'
import { siteShellCopy } from '@/lib/site-i18n'
import { STATUS_SUPPORT_EMAIL } from '@/lib/status-support'

const baseMetadata: Metadata = {
  title: abuseEnglish.title,
  description: abuseEnglish.lead,
  alternates: { canonical: 'https://kmerhosting.com/abuse' },
}

const AbuseReportIsland = island('AbuseReportForm', AbuseReportForm)

export default function AbusePage() {
  const locale = requestLocale()
  const copy = abuseCopy(locale)
  return (
    <main id="main-content" class="page-main abuse-page">
      <section data-kh-zone="abuse.hero" class="page-hero catalog-detail__hero" aria-labelledby="abuse-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h1 id="abuse-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.lead}</p>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="abuse" class="section abuse-page__body" aria-labelledby="abuse-title">
        <Grid>
          <Column sm={4} md={8} lg={11}>
            <AbuseReportIsland locale={locale} copy={copy} privacy={siteShellCopy(locale).privacy} privacyHref={localizedHref('/privacy', locale)} supportEmail={STATUS_SUPPORT_EMAIL} />
          </Column>
          <Column sm={4} md={8} lg={5}>
            <aside class="abuse-help" aria-labelledby="abuse-help-title">
              <h2 id="abuse-help-title">{copy.helpTitle}</h2>
              <p>{copy.helpSecrets}</p>
              <p>{copy.helpChild}</p>
              <p>{copy.helpScope}</p>
              <p><Link href={localizedHref('/acceptable-use', locale)}>{policySeo('acceptableUse')(locale)?.title ?? 'Acceptable Use Policy'}</Link></p>
            </aside>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => {
    const copy = abuseCopy(locale)
    return { title: copy.title, description: copy.lead }
  })
}
