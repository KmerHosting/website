import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Accordion, AccordionItem, Button, Column, Grid, Tile } from '@/carbon'
import { Checkmark } from '@/carbon/icons'
import { REFERRAL_DASH_URL, referralCopy } from '@/lib/referral-i18n'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'
import { referralCopy as seoCopy } from '@/lib/referral-i18n'

const baseMetadata: Metadata = {
  title: 'Referral program',
  description: 'Share your KmerHosting referral link: the people you refer get $15 of credit after their first purchase, and you earn 10% on their first 5 purchases.',
  alternates: { canonical: 'https://kmerhosting.com/referral' },
  openGraph: {
    title: 'Referral program',
    description: 'Recommend KmerHosting: $15 of credit for your referrals, 10% for you on their first 5 purchases.',
    url: 'https://kmerhosting.com/referral',
    type: 'website',
  },
}

export default function ReferralPage() {
  const locale = requestLocale()
  const copy = referralCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`

  return (
    <main id="main-content" class="page-main partners-page program-page">
      <section data-kh-zone="referral.hero" class="page-hero catalog-detail__hero" aria-labelledby="referral-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <p class="eyebrow">{copy.eyebrow}</p>
            <h1 id="referral-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={REFERRAL_DASH_URL}>{copy.cta}</Button>
            </div>
            <p class="program-hint">{copy.ctaHint}</p>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="referral-facts" class="section" aria-label={copy.eyebrow}>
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

      <section data-kh-zone="referral-steps" class="section products-section" aria-labelledby="referral-steps-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="referral-steps-title" class="section__title">{copy.stepsTitle}</h2>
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

      <section data-kh-zone="referral-rules" class="section" aria-labelledby="referral-rules-title">
        <Grid>
          <Column sm={4} md={8} lg={8}>
            <h2 id="referral-rules-title" class="section__title">{copy.rulesTitle}</h2>
            <ul class="program-rules">
              <For each={copy.rules}>{(rule) => (
                <li><Checkmark size={16} aria-hidden="true" /><span>{rule}</span></li>
              )}</For>
            </ul>
          </Column>
          <Column sm={4} md={8} lg={{ span: 7, offset: 9 }}>
            <Tile class="partners-card program-partners">
              <h3>{copy.partnersTitle}</h3>
              <p>{copy.partnersText}</p>
              <Button kind="tertiary" href={`${prefix}/partners`}>{copy.partnersCta}</Button>
            </Tile>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="referral-faq" class="section products-section" aria-labelledby="referral-faq-title">
        <Grid>
          <Column sm={4} md={8} lg={5}>
            <h2 id="referral-faq-title" class="section__title">{publicPagesCopy(locale).faqTitle}</h2>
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

      <section data-kh-zone="referral-final" class="section partners-cta" aria-labelledby="referral-final-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h2 id="referral-final-title" class="section__title">{copy.finalTitle}</h2>
            <p class="section__subtitle">{copy.finalText}</p>
            <Button href={REFERRAL_DASH_URL}>{copy.cta}</Button>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = seoCopy(locale as never); return pageSeo(locale, copy.title, copy.intro) })
}
