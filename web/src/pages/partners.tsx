import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Accordion, AccordionItem, Button, Column, Grid, Tile } from '@/carbon'
import { ChevronRight, Checkmark, VirtualMachine, Store } from '@/carbon/icons'
import { RESELLER_TIERS, RESELLER_VPS_PLANS, formatNumber, formatUsd, partnersCopy } from '@/lib/partners-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'
import { ManualDownloadButton } from '@/components/sections/islands'
import { partnersCopy as seoCopy } from '@/lib/partners-i18n'

const baseMetadata: Metadata = {
  title: 'Partner Program',
  description: 'Resell Reseller Hosting DirectAdmin and Reseller VPS Server under your brand. A 15% to 30% discount on every order and renewal, set by your monthly recurring revenue.',
  alternates: { canonical: 'https://kmerhosting.com/partners' },
  openGraph: {
    title: 'Partner Program',
    description: 'Buy Reseller Hosting DirectAdmin and Reseller VPS Server at a 15% to 30% discount and sell to your own customers.',
    url: 'https://kmerhosting.com/partners',
    type: 'website',
  },
}

const PRODUCT_ICONS = { da: Store, vps: VirtualMachine } as const

export default function PartnersPage() {
  const locale = requestLocale()
  const copy = partnersCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const applyHref = `${prefix}/partners/apply`

  return (
    <main id="main-content" class="page-main partners-page">
      <section data-kh-zone="partners.hero" class="page-hero catalog-detail__hero" aria-labelledby="partners-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <p class="eyebrow">{copy.eyebrow}</p>
            <h1 id="partners-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
            <div class="hero__actions">
              <Button href={applyHref}>{copy.apply}</Button>
              <Button kind="tertiary" href="#partner-tiers">{copy.seeTiers}</Button>
              <ManualDownloadButton manual="partners" locale={locale} kind="ghost" />
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="partners-products" class="section" aria-labelledby="partners-products-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="partners-products-title" class="section__title">{copy.productsTitle}</h2>
            <p class="section__subtitle">{copy.productsIntro}</p>
          </Column>
          <For each={copy.products}>{(product) => {
            const Icon = PRODUCT_ICONS[product.key]
            const href = product.href.startsWith('#') ? product.href : `${prefix}${product.href}`
            return (
              <Column sm={4} md={4} lg={8}>
                <Tile class="partners-card">
                  <Icon size={24} class="partners-card__icon" aria-hidden="true" />
                  <h3><a href={href}>{product.title} <ChevronRight size={16} aria-hidden="true" /></a></h3>
                  <p>{product.text}</p>
                </Tile>
              </Column>
            )
          }}</For>
        </Grid>
      </section>

      <section data-kh-zone="partners-tiers" id="partner-tiers" class="section products-section" aria-labelledby="partners-tiers-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="partners-tiers-title" class="section__title">{copy.tiersTitle}</h2>
            <p class="section__subtitle">{copy.tiersIntro}</p>
          </Column>
          <Column sm={4} md={8} lg={16}>
            <div class="partners-tiers">
              <For each={RESELLER_TIERS}>{(tier) => (
                <Tile class="partners-tier">
                  <h3>{copy.tierNames[tier.key]}</h3>
                  <p class="partners-tier__value"><strong>{tier.percent}%</strong> <span>{copy.tierBenefit}</span></p>
                  <p class="partners-tier__unlock">{tier.mrrUsd ? copy.tierFromMrr.replace('{mrr}', formatUsd(locale, tier.mrrUsd)) : copy.tierFromActivation}</p>
                </Tile>
              )}</For>
            </div>
          </Column>
          <Column sm={4} md={8} lg={16}>
            <p class="partners-note">{copy.tiersNote}</p>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="partners-vps" id="reseller-vps" class="section" aria-labelledby="partners-vps-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="partners-vps-title" class="section__title">{copy.vpsTitle}</h2>
            <p class="section__subtitle">{copy.vpsIntro}</p>
          </Column>
          <Column sm={4} md={8} lg={16}>
            <div class="partners-vps">
              <For each={RESELLER_VPS_PLANS}>{(plan) => (
                <Tile class="partners-tier">
                  <h3>{plan.name}</h3>
                  <p class="partners-tier__value"><strong>{formatUsd(locale, plan.monthlyUsd)}</strong> <span>{copy.vpsPerMonth}</span></p>
                  <ul>
                    <li><Checkmark size={16} aria-hidden="true" /><span>{copy.vpsSpecs.vcpu.replace('{n}', formatNumber(locale, plan.vcpu))}</span></li>
                    <li><Checkmark size={16} aria-hidden="true" /><span>{copy.vpsSpecs.ram.replace('{n}', formatNumber(locale, plan.ramGb))}</span></li>
                    <li><Checkmark size={16} aria-hidden="true" /><span>{copy.vpsSpecs.disk.replace('{n}', formatNumber(locale, plan.diskGb))}</span></li>
                    <li><Checkmark size={16} aria-hidden="true" /><span>{copy.vpsSpecs.maxVps.replace('{n}', formatNumber(locale, plan.maxVps))}</span></li>
                    <li><Checkmark size={16} aria-hidden="true" /><span>{copy.vpsSpecs.traffic.replace('{n}', formatNumber(locale, plan.trafficTb))}</span></li>
                  </ul>
                </Tile>
              )}</For>
            </div>
          </Column>
          <Column sm={4} md={8} lg={16}>
            <h3 class="partners-subtitle">{copy.vpsFeaturesTitle}</h3>
            <ul class="program-rules">
              <For each={copy.vpsFeatures}>{(item) => (
                <li><Checkmark size={16} aria-hidden="true" /><span>{item}</span></li>
              )}</For>
            </ul>
            <p class="partners-note">{copy.vpsNote}</p>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="partners-terms" class="section products-section" aria-labelledby="partners-terms-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="partners-terms-title" class="section__title">{copy.termsTitle}</h2>
            <ul class="program-rules">
              <For each={copy.terms}>{(item) => (
                <li><Checkmark size={16} aria-hidden="true" /><span>{item}</span></li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="partners-steps" class="section" aria-labelledby="partners-steps-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="partners-steps-title" class="section__title">{copy.stepsTitle}</h2>
            <ol class="partners-steps">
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

      <section data-kh-zone="partners-faq" class="section products-section" aria-labelledby="partners-faq-title">
        <Grid>
          <Column sm={4} md={8} lg={5}>
            <h2 id="partners-faq-title" class="section__title">{copy.faqTitle}</h2>
          </Column>
          <Column sm={4} md={8} lg={{ span: 10, offset: 1 }}>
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

      <section data-kh-zone="partners-cta" class="section partners-cta" aria-labelledby="partners-cta-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h2 id="partners-cta-title" class="section__title">{copy.ctaTitle}</h2>
            <p class="section__subtitle">{copy.ctaText}</p>
            <Button href={applyHref}>{copy.apply}</Button>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = seoCopy(locale as never); return pageSeo(locale, copy.title, copy.intro) })
}
