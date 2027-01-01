import type { KmerLocale } from '@/lib/locales'
import { Button, Column, Grid } from '@/carbon'
import { Catalog, UserFollow } from '@/carbon/icons'
import type { HomeExtraCopy } from '@/lib/home-extra-i18n'

function localizedHref(href: string, locale: KmerLocale) {
  if (locale === 'en') return href
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const path = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  return `/${locale}${path === '/' ? '/' : path}${hash}`
}

// A flat rounded panel on the page, like the dashboard's panels (no dark band).
export function HomeCtaSection(props: { copy: HomeExtraCopy; locale: KmerLocale }) {
  return (
    <section data-kh-zone="cta" id="get-started" class="cta-section" aria-labelledby="cta-title">
      <Grid>
        <Column sm={4} md={6} lg={10}>
          <h2 id="cta-title">{props.copy.readyTitle}</h2>
          <p data-reveal="true">{props.copy.readyText}</p>
          <div class="hero__actions" data-reveal="true">
            <Button href={localizedHref('/services', props.locale)} renderIcon={Catalog}>{props.copy.chooseService}</Button>
            <Button href="https://dash.kmerhosting.com/register/" kind="tertiary" renderIcon={UserFollow}>{props.copy.register}</Button>
          </div>
        </Column>
      </Grid>
    </section>
  )
}
