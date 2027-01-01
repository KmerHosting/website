import type { Metadata } from '@/seo/metadata'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { Button, Column, Grid } from '@/carbon'
import { InfoSection } from '@/components/info-section'
import { careersCopy } from '@/lib/trust-pages-i18n'

export function meta(): Metadata {
  const copy = careersCopy(requestLocale())
  return localizedMetadata({ title: copy.metaTitle, description: copy.metaDescription, robots: { index: true, follow: true } })
}

export default function CareersPage() {
  const locale = requestLocale()
  const copy = careersCopy(locale)
  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="careers.hero" class="page-hero catalog-detail__hero" aria-labelledby="careers-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="careers-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href="mailto:hello@kmerhosting.com?subject=Careers">{copy.cta}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <InfoSection id="careers-roles" title={copy.rolesTitle} intro={copy.rolesIntro} rows={copy.roles} />
      <InfoSection id="careers-apply" title={copy.applyTitle} intro={copy.applyIntro} rows={copy.apply} alt />
    </main>
  )
}
