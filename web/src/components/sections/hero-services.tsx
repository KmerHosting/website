// Home page, right under the hero: the four main services, each with its entry price and what the
// entry plan includes. Prices follow the live catalog (behaviors/live-prices.ts).
import { For, Show } from 'solid-js'
import type { KmerLocale } from '@/lib/locales'
import { Column, Grid, Link, Tile } from '@/carbon'
import { Checkmark } from '@/carbon/icons'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { localizeCatalogValue } from '@/lib/catalog-i18n'
import { freeDomainCopy } from '@/lib/free-domain-i18n'
import { liveServices } from '@/lib/live-catalog'
import { findServiceLanding } from '@/lib/service-landing'
import { siteShellCopy } from '@/lib/site-i18n'
import { liveFrom, lowestPrice } from '@/lib/starting-price'
import { compareCopy } from '@/lib/trust-pages-i18n'

const vpsServer: Record<string, string> = {
  en: 'VPS Server', fr: 'Serveur VPS', es: 'Servidor VPS', pt: 'Servidor VPS', de: 'VPS-Server', it: 'Server VPS', nl: 'VPS-server',
  pl: 'Serwer VPS', ru: 'VPS-сервер', tr: 'VPS Sunucu', id: 'Server VPS', vi: 'Máy chủ VPS', 'zh-Hans': 'VPS 服务器', 'zh-Hant': 'VPS 伺服器',
  ja: 'VPSサーバー', ko: 'VPS 서버', ar: 'خادم VPS', fa: 'سرور VPS', ur: 'VPS سرور', hi: 'VPS सर्वर', bn: 'VPS সার্ভার', ta: 'VPS சர்வர்',
  te: 'VPS సర్వర్', mr: 'VPS सर्व्हर', gu: 'VPS સર્વર', pa: 'VPS ਸਰਵਰ',
}

type NavKey = 'navShared' | 'navDatabase' | 'navReseller'
// Sizes in px. The marks have different shapes, so each one gets the box that makes it look as large
// as the others (about the same area), not the same height.
const logos = {
  linux: { src: '/platform-logos/linux.svg', width: 62, height: 73 },
  cpanel: { src: '/platform-logos/cpanel.svg', width: 78, height: 52 },
  postgresql: { src: '/platform-logos/postgresql.svg', width: 68, height: 70 },
  directadmin: { src: '/platform-logos/directadmin.svg', width: 62, height: 72 },
}
const main: Array<{ slugs: readonly string[]; path: string; logo: keyof typeof logos; label?: NavKey; freeDomain?: boolean }> = [
  { slugs: ['lxc-vps-hosting'], path: '/vps-hosting', logo: 'linux' },
  // Every service of the Shared Hosting page: the card shows the lowest of their prices.
  { slugs: findServiceLanding('shared-hosting')!.slugs, path: '/shared-hosting', logo: 'cpanel', label: 'navShared', freeDomain: true },
  { slugs: ['database-hosting'], path: '/services/database-hosting', logo: 'postgresql', label: 'navDatabase' },
  { slugs: ['reseller-hosting-directadmin'], path: '/reseller-hosting', logo: 'directadmin', label: 'navReseller', freeDomain: true },
]

export function HeroServices(props: { locale: KmerLocale; label: string }) {
  const locale = props.locale
  const words = compareCopy(locale)
  const nav = siteShellCopy(locale)
  const catalog = liveServices()
  const cards = main.flatMap((entry) => {
    const items = catalog.filter((item) => entry.slugs.includes(item.slug) && getCatalogStatus(item) === 'available')
    const item = { pricing: items.flatMap(({ pricing }) => pricing ?? []) }
    const price = lowestPrice(item)
    if (price === null) return []
    // The price and the listed features come from the same plan.
    const plan = item.pricing.flatMap((group) => group.plans).find(({ priceValue }) => priceValue === price)
    // FTP accounts and yearly-billing offers say little about an entry plan.
    const features = (plan?.features ?? []).filter((feature) => !/FTP|annual/i.test(feature)).slice(0, 4)
    return [{
      ...entry,
      name: entry.label ? nav[entry.label] : vpsServer[locale] ?? vpsServer.en,
      price,
      live: liveFrom(item, price),
      features: [...(entry.freeDomain ? [freeDomainCopy(locale).plan] : []), ...localizeCatalogValue(features, locale)],
    }]
  })
  return (
    <section data-kh-zone="home.services" class="hero-services" aria-label={props.label}>
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <ul class="hero-services__grid">
            <For each={cards}>
              {(card) => (
                <li>
                  <Link href={locale === 'en' ? card.path : `/${locale}${card.path}`} class="hero-services__link">
                    <Tile class="hero-services__card">
                      <h2 class="hero-services__name">{card.name}</h2>
                      <p class="hero-services__price">
                        {words.from} <strong {...card.live}>{`$${card.price.toFixed(2)}`}</strong>{words.perMonth}
                      </p>
                      <Show when={card.features.length}>
                        <ul class="hero-services__features">
                          <For each={card.features}>{(feature) => <li><Checkmark size={16} aria-hidden="true" />{feature}</li>}</For>
                        </ul>
                      </Show>
                      {/* Decorative: the title already names the service. */}
                      <img class="hero-services__logo" {...logos[card.logo]} alt="" decoding="async" />
                    </Tile>
                  </Link>
                </li>
              )}
            </For>
          </ul>
        </Column>
      </Grid>
    </section>
  )
}
