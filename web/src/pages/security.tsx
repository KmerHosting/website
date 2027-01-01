import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Button, Column, Grid } from '@/carbon'
import { InfoSection } from '@/components/info-section'
import { securityCopy } from '@/lib/trust-pages-i18n'

export function meta(): Metadata {
  const copy = securityCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

export default function SecurityPage() {
  const locale = requestLocale()
  const copy = securityCopy(locale)
  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="security.hero" class="page-hero catalog-detail__hero" aria-labelledby="security-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="security-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href="mailto:hello@kmerhosting.com?subject=Security%20report">{copy.report}</Button>
              <Button href="https://status.kmerhosting.com" target="_blank" rel="noreferrer" kind="tertiary">{copy.status}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <InfoSection id="security-controls" title={copy.controlsTitle} rows={copy.controls} />
      <InfoSection id="security-shared" title={copy.sharedTitle} intro={copy.sharedIntro} rows={copy.shared} alt />
      <InfoSection id="security-report" title={copy.reportTitle} intro={copy.reportIntro} rows={copy.reportRows} />
    </main>
  )
}
