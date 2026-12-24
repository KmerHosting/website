import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import aboutTranslations from '@/lib/i18n/about.json'
import {
  Button,
  Column,
  Grid,
  Layer,
  StructuredListBody,
  StructuredListCell,
  StructuredListRow,
  StructuredListWrapper,
} from '@/carbon'
import { ChevronRight, Email, Enterprise, Location } from '@/carbon/icons'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'About us',
  description: 'KmerHosting is an independent hosting provider based in Yaoundé, Cameroon: web hosting, VPS, domains and email in one account.',
  alternates: { canonical: 'https://kmerhosting.com/about' },
  openGraph: {
    title: 'About us',
    description: 'KmerHosting is an independent hosting provider based in Yaoundé, Cameroon: web hosting, VPS, domains and email in one account.',
    url: 'https://kmerhosting.com/about',
    type: 'website',
  },
}

const organizationStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  // Same @id as the site-wide Organization node in app/layout.tsx, so both describe one entity.
  '@id': 'https://kmerhosting.com/#organization',
  name: 'KmerHosting',
  url: 'https://kmerhosting.com/',
  email: 'hello@kmerhosting.com',
  address: {
    '@type': 'PostalAddress',
    postOfficeBoxNumber: 'P.O. Box 19901',
    streetAddress: 'Bastos',
    addressLocality: 'Yaoundé',
    addressRegion: 'Centre',
    addressCountry: 'CM',
  },
}

type AboutPageCopy = {
  title: string
  intro: string
  offerTitle: string
  offerIntro: string
  services: Array<{ title: string; description: string; href: string }>
  workTitle: string
  principles: Array<[string, string]>
  contactTitle: string
  contactIntro: string
  addressLabel: string
  emailLabel: string
  supportLabel: string
  supportValue: string
  contactSupport: string
}

const en: AboutPageCopy = {
  title: 'About KmerHosting.',
  intro: 'KmerHosting is an independent hosting provider based in Yaoundé, Cameroon. We run web hosting, VPS, domains and email for individuals, developers and businesses.',
  offerTitle: 'What we offer',
  offerIntro: 'Everything is ordered, paid and managed from one KmerHosting account.',
  services: [
    { title: 'Shared Hosting', description: 'DirectAdmin or cPanel, with WordPress, PHP, Node.js, Python and Laravel plans.', href: '/services/shared-hosting-cpanel' },
    { title: 'Reseller Hosting', description: 'White-label DirectAdmin accounts for your own clients.', href: '/services/reseller-hosting-directadmin' },
    { title: 'VPS Hosting (LXC)', description: 'Linux servers with root access, hosted in France, Europe.', href: '/services/lxc-vps-hosting' },
    { title: 'Domains', description: 'Register, transfer and manage domain names and DNS.', href: '/services/domain-registration' },
    { title: 'Email Hosting', description: 'Professional mailboxes on your own domain.', href: '/services/email-hosting' },
  ],
  workTitle: 'How we work',
  principles: [
    ['One account', 'Billing, renewals and every service in the same dashboard.'],
    ['Clear prices', 'Prices in USD, published on the website, with no surprise at renewal.'],
    ['Real support', 'Our team answers by email and live chat, Monday to Saturday.'],
  ],
  contactTitle: 'Contact',
  contactIntro: 'Write to us or send mail to our postal address.',
  addressLabel: 'Postal address',
  emailLabel: 'Email',
  supportLabel: 'Support',
  supportValue: 'Email and live chat, Monday to Saturday, 9:00 to 22:00 (UTC+1)',
  contactSupport: 'Contact support',
}

const fr: AboutPageCopy = {
  title: 'À propos de KmerHosting.',
  intro: 'KmerHosting est un hébergeur indépendant basé à Yaoundé, au Cameroun. Nous proposons hébergement web, VPS, domaines et e-mail aux particuliers, développeurs et entreprises.',
  offerTitle: 'Nos services',
  offerIntro: 'Tout se commande, se paie et se gère depuis un seul compte KmerHosting.',
  services: [
    { title: 'Hébergement mutualisé', description: 'DirectAdmin ou cPanel, avec des offres WordPress, PHP, Node.js, Python et Laravel.', href: '/services/shared-hosting-cpanel' },
    { title: 'Hébergement revendeur', description: 'Comptes DirectAdmin en marque blanche pour vos propres clients.', href: '/services/reseller-hosting-directadmin' },
    { title: 'VPS Hosting (LXC)', description: 'Serveurs Linux avec accès root, hébergés en France, en Europe.', href: '/services/lxc-vps-hosting' },
    { title: 'Domaines', description: 'Enregistrez, transférez et gérez vos noms de domaine et votre DNS.', href: '/services/domain-registration' },
    { title: 'Hébergement e-mail', description: 'Boîtes e-mail professionnelles sur votre propre domaine.', href: '/services/email-hosting' },
  ],
  workTitle: 'Notre façon de travailler',
  principles: [
    ['Un seul compte', 'Facturation, renouvellements et tous vos services dans le même tableau de bord.'],
    ['Des prix clairs', 'Prix en USD, publiés sur le site, sans surprise au renouvellement.'],
    ['Un vrai support', 'Notre équipe répond par e-mail et chat en direct, du lundi au samedi.'],
  ],
  contactTitle: 'Contact',
  contactIntro: 'Écrivez-nous ou envoyez un courrier à notre adresse postale.',
  addressLabel: 'Adresse postale',
  emailLabel: 'E-mail',
  supportLabel: 'Support',
  supportValue: 'E-mail et chat en direct, du lundi au samedi, 9 h à 22 h (UTC+1)',
  contactSupport: 'Contacter le support',
}

const addressLines = ['KmerHosting', 'P.O. Box 19901', 'Bastos, Yaoundé', 'Centre Region, Cameroon']

export default function AboutPage() {
  const locale = requestLocale()
  const copy = locale === 'fr' ? fr : applyOverlay(en, (aboutTranslations as Record<string, Overlay>)[locale])
  const prefix = locale === 'en' ? '' : `/${locale}`
  return (
    <main id="main-content" class="page-main">
      <script type="application/ld+json" innerHTML={JSON.stringify(organizationStructuredData)} />

      <section class="page-hero catalog-detail__hero" aria-labelledby="about-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="about-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-labelledby="about-offer-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <h2 id="about-offer-title" class="section__title">{copy.offerTitle}</h2>
            <p class="section__subtitle">{copy.offerIntro}</p>
            <ul class="compact-links">
              <For each={copy.services}>{({ title, description, href }) => (
                <li>
                  <a href={`${prefix}${href}`} class="compact-links__item">
                    <strong>{title} <ChevronRight size={16} aria-hidden="true" /></strong>
                    <span>{description}</span>
                  </a>
                </li>
              )}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section class="section products-section" aria-labelledby="about-work-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="about-work-title" class="section__title">{copy.workTitle}</h2>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.workTitle}>
                <StructuredListBody>
                  <For each={copy.principles}>{([title, description]) => (
                    <StructuredListRow>
                      <StructuredListCell><strong>{title}</strong></StructuredListCell>
                      <StructuredListCell><p>{description}</p></StructuredListCell>
                    </StructuredListRow>
                  )}</For>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
          </Column>
        </Grid>
      </section>

      <section class="section" aria-labelledby="about-contact-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="about-contact-title" class="section__title">{copy.contactTitle}</h2>
            <p class="section__subtitle">{copy.contactIntro}</p>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Layer>
              <StructuredListWrapper aria-label={copy.contactTitle}>
                <StructuredListBody>
                  <StructuredListRow>
                    <StructuredListCell><Location size={20} aria-hidden="true" /> <strong>{copy.addressLabel}</strong></StructuredListCell>
                    <StructuredListCell>
                      <address style={{ 'font-style': 'normal' }}>
                        <For each={addressLines}>{(line) => <span style={{ display: 'block' }}>{line}</span>}</For>
                      </address>
                    </StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><Enterprise size={20} aria-hidden="true" /> <strong>{copy.emailLabel}</strong></StructuredListCell>
                    <StructuredListCell>
                      <a href="mailto:hello@kmerhosting.com">hello@kmerhosting.com</a>
                    </StructuredListCell>
                  </StructuredListRow>
                  <StructuredListRow>
                    <StructuredListCell><Email size={20} aria-hidden="true" /> <strong>{copy.supportLabel}</strong></StructuredListCell>
                    <StructuredListCell>
                      <a href="mailto:support@kmerhosting.com">support@kmerhosting.com</a>
                      <p>{copy.supportValue}</p>
                    </StructuredListCell>
                  </StructuredListRow>
                </StructuredListBody>
              </StructuredListWrapper>
            </Layer>
            <div class="hero__actions">
              <Button href={`${prefix}/support`}>{copy.contactSupport}</Button>
            </div>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata)
}
