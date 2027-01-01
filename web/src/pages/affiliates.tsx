import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Accordion, AccordionItem, Button, Column, Grid, Tile } from '@/carbon'
import { Checkmark } from '@/carbon/icons'
import { affiliatesCopy } from '@/lib/affiliates-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'
import { affiliatesCopy as seoCopy } from '@/lib/affiliates-i18n'

const baseMetadata: Metadata = {
  title: 'Affiliate program',
  description: 'Promote KmerHosting and earn 20% recurring commission for 12 months on every paid purchase and renewal of the customers you bring.',
  alternates: { canonical: 'https://kmerhosting.com/affiliates' },
  openGraph: {
    title: 'Affiliate program',
    description: 'Earn 20% recurring commission for 12 months by promoting KmerHosting to your audience.',
    url: 'https://kmerhosting.com/affiliates',
    type: 'website',
  },
}

export default function AffiliatesPage() {
  const locale = requestLocale()
  const copy = affiliatesCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const applyHref = `${prefix}/affiliates/apply`

  return (
    <main id="main-content" class="page-main partners-page program-page">
      <section data-kh-zone="affiliates.hero" class="page-hero catalog-detail__hero" aria-labelledby="affiliates-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <p class="eyebrow">{copy.eyebrow}</p>
            <h1 id="affiliates-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={applyHref}>{copy.cta}</Button>
            </div>
            <p class="program-hint">{copy.ctaHint}</p>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-facts" class="section" aria-label={copy.eyebrow}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <ul class="program-numbers">
              <For each={copy.numbers}>{(item) => (
                <li>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-steps" class="section products-section" aria-labelledby="affiliates-steps-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="affiliates-steps-title" class="section__title">{copy.stepsTitle}</h2>
            <ol class="partners-steps program-steps">
              <For each={copy.steps}>{(step, index) => (
                <li>
                  <span class="partners-steps__number" aria-hidden="true">{index() + 1}</span>
                  <strong>{step.title}</strong>
                  <span>{step.text}</span>
                </li>
              )}</For>
            </ol>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-rules" class="section" aria-labelledby="affiliates-rules-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="affiliates-rules-title" class="section__title">{copy.rulesTitle}</h2>
            <ul class="program-rules">
              <For each={copy.rules}>{(rule) => (
                <li><Checkmark size={16} aria-hidden="true" /><span>{rule}</span></li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-compare" class="section products-section" aria-labelledby="affiliates-compare-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="affiliates-compare-title" class="section__title">{copy.compareTitle}</h2>
            <p class="section__subtitle">{copy.compareIntro}</p>
            <div class="program-compare">
              <For each={copy.compare}>{(item) => (
                <Tile class="partners-card program-compare__card">
                  <h3>{item.name}</h3>
                  <p>{item.who}</p>
                  <p><strong>{item.reward}</strong></p>
                  <p>{item.how}</p>
                  <Button kind="tertiary" href={`${prefix}${item.href}`}>{item.cta}</Button>
                </Tile>
              )}</For>
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-faq" class="section" aria-labelledby="affiliates-faq-title">
        <Grid>
          <Column sm={4} md={8} lg={5}>
            <h2 id="affiliates-faq-title" class="section__title">{copy.faqTitle}</h2>
          </Column>
          <Column sm={4} md={8} lg={{ span: 10, offset: 6 }}>
            <Accordion align="start">
              <For each={copy.faq}>{(item) => (
                <AccordionItem title={item.question}>
                  <p>{item.answer}</p>
                </AccordionItem>
              )}</For>
            </Accordion>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="affiliates-final" class="section partners-cta" aria-labelledby="affiliates-final-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h2 id="affiliates-final-title" class="section__title">{copy.finalTitle}</h2>
            <p class="section__subtitle">{copy.finalText}</p>
            <Button href={applyHref}>{copy.cta}</Button>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = seoCopy(locale as never); return pageSeo(locale, copy.title, copy.intro) })
}
