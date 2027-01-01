import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import aboutTranslations from '@/lib/i18n/about.json'
import { supportHours } from '@/lib/support-hours'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'About us',
  description: 'KmerHosting is a cloud computing and web hosting company based in Yaoundé, Cameroon: web hosting, VPS, domains and email in one account.',
  alternates: { canonical: 'https://kmerhosting.com/about' },
  openGraph: {
    title: 'About us',
    description: 'KmerHosting is a cloud computing and web hosting company based in Yaoundé, Cameroon: web hosting, VPS, domains and email in one account.',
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
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'customer support', email: 'support@kmerhosting.com' },
    { '@type': 'ContactPoint', contactType: 'billing support', email: 'billing@kmerhosting.com' },
    { '@type': 'ContactPoint', contactType: 'sales', email: 'sales@kmerhosting.com' },
    { '@type': 'ContactPoint', contactType: 'abuse reports', email: 'abuse@kmerhosting.com' },
  ],
}

type AboutPageCopy = {
  title: string
  intro: string
  scope: string
  offerTitle: string
  offerIntro: string
  services: Array<{ title: string; description: string; href: string }>
  contactTitle: string
  contactIntro: string
  contacts: Array<{ address: string; use: string }>
  addressLabel: string
  supportLabel: string
}

const en: AboutPageCopy = {
  title: 'About KmerHosting',
  intro: 'KmerHosting is a cloud computing and web hosting company based in Yaoundé, Cameroon.',
  scope: 'We run web hosting, VPS, domains and email for individuals, developers and businesses.',
  offerTitle: 'What we offer',
  offerIntro: 'Everything is ordered, paid and managed from one KmerHosting account.',
  services: [
    { title: 'Shared Hosting', description: 'DirectAdmin or cPanel, with WordPress, PHP, Node.js, Python and Laravel plans.', href: '/services/shared-hosting-cpanel' },
    { title: 'Reseller Hosting', description: 'White-label DirectAdmin accounts for your own clients.', href: '/services/reseller-hosting-directadmin' },
    { title: 'VPS Hosting (LXC)', description: 'Linux servers with root access, hosted in France, Europe.', href: '/services/lxc-vps-hosting' },
    { title: 'Domains', description: 'Register, transfer and manage domain names and DNS.', href: '/services/domain-registration' },
    { title: 'Email Hosting', description: 'Professional mailboxes on your own domain.', href: '/services/email-hosting' },
  ],
  contactTitle: 'Contact',
  contactIntro: 'Choose the address that matches your request.',
  contacts: [
    { address: 'hello@kmerhosting.com', use: 'General questions' },
    { address: 'support@kmerhosting.com', use: 'Technical help' },
    { address: 'billing@kmerhosting.com', use: 'Payments, invoices and refunds' },
    { address: 'sales@kmerhosting.com', use: 'Advice before you order' },
    { address: 'abuse@kmerhosting.com', use: 'Phishing, spam and other abuse' },
  ],
  addressLabel: 'Postal address',
  supportLabel: 'Support',
}

const fr: AboutPageCopy = {
  title: 'À propos de KmerHosting',
  intro: 'KmerHosting est une entreprise de cloud computing et d’hébergement web basée à Yaoundé, au Cameroun.',
  scope: 'Nous proposons hébergement web, VPS, domaines et e-mail aux particuliers, développeurs et entreprises.',
  offerTitle: 'Nos services',
  offerIntro: 'Tout se commande, se paie et se gère depuis un seul compte KmerHosting.',
  services: [
    { title: 'Hébergement mutualisé', description: 'DirectAdmin ou cPanel, avec des offres WordPress, PHP, Node.js, Python et Laravel.', href: '/services/shared-hosting-cpanel' },
    { title: 'Hébergement revendeur', description: 'Comptes DirectAdmin en marque blanche pour vos propres clients.', href: '/services/reseller-hosting-directadmin' },
    { title: 'VPS Hosting (LXC)', description: 'Serveurs Linux avec accès root, hébergés en France, en Europe.', href: '/services/lxc-vps-hosting' },
    { title: 'Domaines', description: 'Enregistrez, transférez et gérez vos noms de domaine et votre DNS.', href: '/services/domain-registration' },
    { title: 'Hébergement e-mail', description: 'Boîtes e-mail professionnelles sur votre propre domaine.', href: '/services/email-hosting' },
  ],
  contactTitle: 'Contact',
  contactIntro: 'Choisissez l’adresse qui correspond à votre demande.',
  contacts: [
    { address: 'hello@kmerhosting.com', use: 'Questions générales' },
    { address: 'support@kmerhosting.com', use: 'Aide technique' },
    { address: 'billing@kmerhosting.com', use: 'Paiements, factures et remboursements' },
    { address: 'sales@kmerhosting.com', use: 'Conseils avant de commander' },
    { address: 'abuse@kmerhosting.com', use: 'Phishing, spam et autres abus' },
  ],
  addressLabel: 'Adresse postale',
  supportLabel: 'Support',
}

const addressLines = ['P.O. Box 19901', 'Bastos, Yaoundé', 'Centre Region, Cameroon']

const aboutCopy = (locale: string) =>
  locale === 'fr' ? fr : applyOverlay(en, (aboutTranslations as Record<string, Overlay>)[locale])

export default function AboutPage() {
  const locale = requestLocale()
  const copy = aboutCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const hours = supportHours(locale)
  return (
    <main id="main-content" class="page-main about-page">
      <script type="application/ld+json" innerHTML={JSON.stringify(organizationStructuredData)} />

      <header class="about-intro">
        <h1>{copy.title}</h1>
        <p>{copy.intro} {copy.scope}</p>
      </header>

      <section data-kh-zone="about-offer" class="about-block" aria-labelledby="about-offer-title">
        <h2 id="about-offer-title">{copy.offerTitle}</h2>
        <div>
          <p>{copy.offerIntro}</p>
          <dl>
            <For each={copy.services}>{({ title, description, href }) => (
              <div>
                <dt><a class="cds--link" href={`${prefix}${href}`}>{title}</a></dt>
                <dd>{description}</dd>
              </div>
            )}</For>
          </dl>
        </div>
      </section>

      <section data-kh-zone="about-hours" class="about-block" aria-labelledby="about-hours-title">
        <h2 id="about-hours-title">{copy.supportLabel}</h2>
        <div>
          <p>{hours.email}</p>
          <p>{hours.chat} {hours.sunday}</p>
        </div>
      </section>

      <section data-kh-zone="about-contact" class="about-block" aria-labelledby="about-contact-title">
        <h2 id="about-contact-title">{copy.contactTitle}</h2>
        <div>
          <p>{copy.contactIntro}</p>
          <dl>
            <For each={copy.contacts}>{({ address, use }) => (
              <div>
                <dt><a class="cds--link" href={`mailto:${address}`}><bdi dir="ltr">{address}</bdi></a></dt>
                <dd>{use}</dd>
              </div>
            )}</For>
            <div>
              <dt>{copy.addressLabel}</dt>
              <dd><address dir="ltr">{addressLines.join(', ')}</address></dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => {
    if (locale === 'en') return undefined
    const copy = aboutCopy(locale)
    return { title: copy.title, description: `${copy.intro} ${copy.scope}` }
  })
}
