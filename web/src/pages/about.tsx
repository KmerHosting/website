import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { applyOverlay, type Overlay } from '@/lib/i18n-overlay'
import aboutTranslations from '@/lib/i18n/about.json'
import { Column, CopyButton, Grid, Link } from '@/carbon'
import { Application, Email, Headset, Partnership, VirtualMachine, Wikis } from '@/carbon/icons'
import { HomeCtaSection } from '@/components/sections/home-cta-section'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { planPageCopy } from '@/lib/plan-page-i18n'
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
}

type AboutPageCopy = {
  title: string
  intro: string
  scope: string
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
  supportSunday: string
  contactSupport: string
}

const en: AboutPageCopy = {
  title: 'About KmerHosting.',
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
  workTitle: 'How we work',
  principles: [
    ['One account', 'Billing, renewals and every service in the same dashboard.'],
    ['Clear prices', 'Prices are in USD. We accept Stripe (Visa, Mastercard, Apple Pay, Google Pay), PayPal and Mobile Money.'],
    ['Real support', 'Our team answers by email and live chat, Monday to Saturday.'],
  ],
  contactTitle: 'Contact',
  contactIntro: 'Write to us or send mail to our postal address.',
  addressLabel: 'Postal address',
  emailLabel: 'Email',
  supportLabel: 'Support',
  supportValue: 'Email and live chat, Monday to Saturday, 8 AM to 9 PM (UTC)',
  supportSunday: 'On Sundays, we reply by email only. Live chat may be unavailable.',
  contactSupport: 'Contact support',
}

const fr: AboutPageCopy = {
  title: 'À propos de KmerHosting.',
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
  workTitle: 'Notre façon de travailler',
  principles: [
    ['Un seul compte', 'Facturation, renouvellements et tous vos services dans le même tableau de bord.'],
    ['Des prix clairs', 'Les prix sont en USD. Nous acceptons Stripe (Visa, Mastercard, Apple Pay, Google Pay), PayPal et Mobile Money.'],
    ['Un vrai support', 'Notre équipe répond par e-mail et chat en direct, du lundi au samedi.'],
  ],
  contactTitle: 'Contact',
  contactIntro: 'Écrivez-nous ou envoyez un courrier à notre adresse postale.',
  addressLabel: 'Adresse postale',
  emailLabel: 'E-mail',
  supportLabel: 'Support',
  supportValue: 'E-mail et chat en direct, du lundi au samedi, de 8 AM à 9 PM (UTC)',
  supportSunday: 'Le dimanche, nous répondons uniquement par e-mail. Le chat en direct peut être indisponible.',
  contactSupport: 'Contacter le support',
}

// Same order as `services` in the texts above.
const serviceIcons = [Application, Partnership, VirtualMachine, Wikis, Email]

// The fact behind each principle, in large type. Same order as `principles`: one account, prices
// in USD, support hours.
const principleFigures = ['1', 'USD', '8 AM – 9 PM UTC']

const addressLines = ['KmerHosting', 'P.O. Box 19901', 'Bastos, Yaoundé', 'Centre Region, Cameroon']

const aboutCopy = (locale: string) =>
  locale === 'fr' ? fr : applyOverlay(en, (aboutTranslations as Record<string, Overlay>)[locale])

export default function AboutPage() {
  const locale = requestLocale()
  const copy = aboutCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  const page = planPageCopy(locale)
  const mail = (address: string) => (
    <span class="about-contact__mail">
      <a class="cds--link" href={`mailto:${address}`}>{address}</a>
      <CopyButton text={address} label={`${page.copyLabel}: ${address}`} feedback={page.copied} />
    </span>
  )
  return (
    <main id="main-content" class="page-main about-page">
      <script type="application/ld+json" innerHTML={JSON.stringify(organizationStructuredData)} />

      <section class="about-opening" aria-labelledby="about-title">
        <div class="about-opening__text">
          <h1 id="about-title">{copy.title}</h1>
          <p class="about-opening__lead">{copy.intro}</p>
          <p class="about-opening__scope">{copy.scope}</p>
        </div>
        <img class="about-opening__mark" src="/brand/logo-mark-white.svg" alt="" width="591" height="550" />
      </section>

      <section class="section about-offer" aria-labelledby="about-offer-title">
        <Grid>
          <Column sm={4} md={8} lg={5}>
            <h2 id="about-offer-title">{copy.offerTitle}</h2>
            <p class="about-lead">{copy.offerIntro}</p>
          </Column>
          <Column sm={4} md={8} lg={11}>
            <ul class="about-services" role="list">
              <For each={copy.services}>{({ title, description, href }, index) => {
                const Icon = serviceIcons[index()] ?? Application
                return (
                  <li>
                    <a href={`${prefix}${href}`}>
                      <Icon size={32} />
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </a>
                  </li>
                )
              }}</For>
            </ul>
          </Column>
        </Grid>
      </section>

      <section class="about-work" aria-labelledby="about-work-title">
        <h2 id="about-work-title">{copy.workTitle}</h2>
        <ul role="list">
          <For each={copy.principles}>{([title, description], index) => (
            <li>
              <h3>{title}</h3>
              <p class="about-work__figure"><bdi dir="ltr">{principleFigures[index()]}</bdi></p>
              <p>{description}{index() === 2 ? ` ${copy.supportSunday}` : ''}</p>
            </li>
          )}</For>
        </ul>
      </section>

      <section class="section about-contact" aria-labelledby="about-contact-title">
        <Grid>
          <Column sm={4} md={8} lg={5}>
            <h2 id="about-contact-title">{copy.contactTitle}</h2>
            <p class="about-lead">{copy.contactIntro}</p>
          </Column>
          <Column sm={4} md={8} lg={11}>
            <dl>
              <div>
                <dt>{copy.emailLabel}</dt>
                <dd>{mail('hello@kmerhosting.com')}</dd>
              </div>
              <div>
                <dt>{copy.supportLabel}</dt>
                <dd>
                  {mail('support@kmerhosting.com')}
                  <p>{copy.supportValue}</p>
                  <p>{copy.supportSunday}</p>
                  <Link href={`${prefix}/support`} renderIcon={Headset}>{copy.contactSupport}</Link>
                </dd>
              </div>
              <div>
                <dt>{copy.addressLabel}</dt>
                <dd><address dir="ltr"><For each={addressLines}>{(line) => <span>{line}</span>}</For></address></dd>
              </div>
            </dl>
          </Column>
        </Grid>
      </section>
      <HomeCtaSection copy={homeExtraCopy(locale)} locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => {
    if (locale === 'en') return undefined
    const copy = aboutCopy(locale)
    return { description: `${copy.intro} ${copy.scope}` }
  })
}
