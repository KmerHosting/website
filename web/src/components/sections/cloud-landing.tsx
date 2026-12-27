// Home page body above the payment and trust strips (components/sections/cloud-landing*.tsx).
import { For, Show } from 'solid-js'
import type { KmerLocale } from '@/lib/locales'
import { Button, Column, Grid, Link, Tag, Tile } from '@/carbon'
import { Catalog, Certificate, DataBase, Email, VirtualMachine, Terminal, Wikis } from '@/carbon/icons'
import type { IconComponent } from '@/carbon/icon'
import { services as serviceCatalog, type CatalogStatus } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { getCatalogDisplayItem } from '@/lib/catalog-display'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { homeCatalogDescription } from '@/lib/home-catalog-i18n'
import type { HomeCopy } from '@/lib/home-i18n'
import type { HomeExtraCopy } from '@/lib/home-extra-i18n'
import { DatacenterLocations } from '@/components/datacenter-locations'
import { HeroBackdrop } from '@/components/hero-backdrop'
import { ProductShot } from '@/components/product-shot'
import { HeroDomainSearch } from '@/components/sections/islands'
import { HeroServices } from '@/components/sections/hero-services'
import { PricingCatalogSection } from '@/components/sections/pricing-catalog'
import { HomeFaqSection } from '@/components/sections/home-faq-section'
import { HomeCtaSection } from '@/components/sections/home-cta-section'

const services = serviceCatalog.map((catalogItem) => {
  const item = getCatalogDisplayItem(catalogItem)
  return { slug: item.slug, name: item.name, shortDescription: item.shortDescription, status: getCatalogStatus(item) }
})

const primaryServices = services.filter(({ status }) => status !== 'coming-soon')

const serviceIcons: Record<string, IconComponent> = {
  'domain-registration': Wikis,
  'email-hosting': Email,
  'database-hosting': DataBase,
  'ssl-certificates': Certificate,
  'kvm-vps-hosting': VirtualMachine,
  'reseller-hosting-directadmin': VirtualMachine,
  'bare-metal-server': Terminal,
}

const serviceLogos: Partial<Record<string, { src: string; alt: string }>> = {
  'lxc-vps-hosting': { src: '/service-logos/lxc.svg', alt: 'Linux Containers' },
  'free-vps': { src: '/service-logos/lxc.svg', alt: 'Linux Containers' },
  'shared-hosting-directadmin': { src: '/platform-logos/directadmin.svg', alt: 'DirectAdmin' },
  'shared-hosting-cpanel': { src: '/platform-logos/cpanel.svg', alt: 'cPanel' },
  'reseller-hosting-directadmin': { src: '/platform-logos/directadmin.svg', alt: 'DirectAdmin' },
  'free-hosting': { src: '/brand/logo-blue-transparent.png', alt: 'KmerHosting' },
  'php-hosting': { src: '/service-logos/php.svg', alt: 'PHP' },
  'wordpress-hosting': { src: '/service-logos/wordpress.svg', alt: 'WordPress' },
  'nodejs-hosting': { src: '/service-logos/nodejs.svg', alt: 'Node.js' },
  'python-hosting': { src: '/service-logos/python.svg', alt: 'Python' },
  'laravel-hosting': { src: '/service-logos/laravel.svg', alt: 'Laravel' },
}

function localizedHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const path = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  if (locale === 'en') return `${path || '/'}${hash}`
  return `/${locale}${path === '/' ? '/' : path}${hash}`
}

function isUnavailable(status: CatalogStatus) {
  return status === 'coming-soon' || status === 'out-of-stock'
}

function statusLabel(status: CatalogStatus, copy: HomeCopy) {
  if (status === 'coming-soon') return copy.comingSoon
  if (status === 'out-of-stock') return copy.outOfStock
  return ''
}

const shotSizes = '(min-width: 66rem) 28rem, 92vw'

export function CloudLanding(props: { locale: KmerLocale; copy: HomeCopy; extraCopy: HomeExtraCopy }) {
  const copy = props.copy
  const locale = props.locale
  const localizedServices = primaryServices.map((item) => ({
    ...item,
    shortDescription: homeCatalogDescription(locale, item.slug, item.shortDescription),
  }))

  return (
    <>
      {/* Home hero, as on the LXC site: the title, one line of lead and the domain search bar
          over the gliding product screens. */}
      <section class="home-hero" aria-labelledby="hero-title">
        <HeroBackdrop />
        <div class="home-hero__inner">
          <h1 id="hero-title" class="home-hero__title">{copy.heroTitle}</h1>
          <p class="home-hero__lead">{copy.heroSubtitle}</p>
          <HeroDomainSearch locale={locale} />
        </div>
      </section>

      <HeroServices locale={locale} label={copy.servicesTitle} />

      <DatacenterLocations copy={copy} locale={locale} />

      {/* Services: the heading over a grid of flat cards, like the dashboard's service list. */}
      <section id="services" class="section capabilities" aria-labelledby="services-title">
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="section-head">
              <div>
                <h2 id="services-title" class="section__title">{copy.servicesTitle}</h2>
                <p class="section__subtitle">{copy.servicesSubtitle}</p>
              </div>
              <Button href={localizedHref('/services', locale)} kind="tertiary" size="md" renderIcon={Catalog}>{copy.exploreServices}</Button>
            </div>
            <ul class="service-grid" aria-label={copy.servicesTitle}>
              <For each={localizedServices}>
                {(service) => {
                  const Icon = serviceIcons[service.slug] ?? VirtualMachine
                  const logo = serviceLogos[service.slug]
                  return (
                    <li class="service-grid__item">
                      <Link href={localizedHref(`/services/${service.slug}`, locale)} class="service-card-link">
                        <Tile class="service-tile">
                          <div class="service-tile__visual">
                            {logo ? <img class="service-tile__logo" src={logo.src} alt={logo.alt} loading="lazy" decoding="async" /> : <Icon size={24} aria-hidden="true" />}
                          </div>
                          <div class="service-tile__content">
                            <h3>{homeCatalogName(locale, service.slug, service.name)}</h3>
                            <p>{service.shortDescription}</p>
                          </div>
                          <Show when={isUnavailable(service.status)}>
                            <Tag class="kh-dot" type={service.status === 'out-of-stock' ? 'red' : 'blue'} size="sm">{statusLabel(service.status, copy)}</Tag>
                          </Show>
                        </Tile>
                      </Link>
                    </li>
                  )
                }}
              </For>
            </ul>
          </Column>
        </Grid>
      </section>

      {/* Product screens: the LXC panel, the hosting panel and webmail, side by side in flat
          rounded cards. Decorative only. */}
      <section class="section product-gallery" aria-hidden="true">
        <div class="product-gallery__grid">
          <ProductShot name="lxc-overview" class="product-shot--night" sizes={shotSizes} />
          <ProductShot name="panel-light" sizes={shotSizes} />
          <ProductShot name="webmail" sizes={shotSizes} />
          <ProductShot name="lxc-terminal" sizes={shotSizes} />
          <ProductShot name="softaculous" sizes={shotSizes} />
          <ProductShot name="panel-dark" class="product-shot--night" sizes={shotSizes} />
        </div>
      </section>

      <PricingCatalogSection locale={locale} compact />
      <HomeFaqSection copy={props.extraCopy} />
      <HomeCtaSection copy={props.extraCopy} locale={locale} />
    </>
  )
}
