import { For } from 'solid-js'
import { requestLocale } from '@/request'
import { benchmarksCopy } from '@/lib/benchmarks-i18n'
import { pageOverlay } from '@/lib/page-overlay'
import sitemapLabels from '@/lib/i18n/sitemap-labels.json'
import { abuseCopy } from '@/lib/abuse-i18n'
import type { Metadata } from '@/seo/metadata'
import type { KmerLocale } from '@/lib/locales'
import { Column, Grid, Link, Tile } from '@/carbon'
import { docsHref } from '@/components/localized-href'
import { services } from '@/lib/catalog'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { siteShellCopy } from '@/lib/site-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Site map',
  description: 'Browse the main KmerHosting website pages, services, documentation and support resources.',
  alternates: { canonical: 'https://kmerhosting.com/sitemap' },
}

function localizedHref(pathname: string, locale: KmerLocale) {
  if (/^https?:\/\//i.test(pathname)) return pathname
  if (pathname === '/docs' || pathname.startsWith('/docs/')) return docsHref(pathname, locale)
  return locale === 'en' ? pathname : `/${locale}${pathname === '/' ? '' : pathname}`
}

const primaryPages = [
  ['Home', '/'],
  ['Pricing', '/pricing'],
  ['Services', '/services'],
  ['Integrations', '/integrations'],
  ['Help center', '/help'],
  ['FAQ', '/faq'],
] as const

const companyPages = [
  ['About us', '/about'],
  ['Partner Program', '/partners'],
  ['Become a partner', '/partners/apply'],
  ['Affiliate program', '/affiliates'],
  ['Become an affiliate', '/affiliates/apply'],
  ['Referral program', '/referral'],
  ['Infrastructure', '/infrastructure'],
  ['Changelog', '/changelog'],
  ['Support', '/support'],
  ['SLA & availability', '/sla'],
] as const

const legalPages = [
  ['Legal overview', '/legal'],
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['Refund policy', '/refund'],
  ['Cookies', '/cookies'],
  ['AI usage', '/ai-usage'],
  ['Trademark guidelines', '/trademark-guidelines'],
  ['Third-party notices', '/third-party-notices'],
] as const

function LinkGroup(props: {
  title: string
  links: ReadonlyArray<readonly [string, string]>
  locale: KmerLocale
}) {
  return (
    <Tile class="site-map__group">
      <h2>{props.title}</h2>
      <ul>
        <For each={props.links}>{([label, href]) => (
          <li>
            <Link href={localizedHref(href, props.locale)}>{label}</Link>
          </li>
        )}</For>
      </ul>
    </Tile>
  )
}

export default function SitemapPage() {
  const locale = requestLocale()
  const shell = siteShellCopy(locale)
  const text = locale === 'fr'
    ? {
        eyebrow: 'Navigation',
        title: 'Plan du site',
        subtitle: 'Accédez rapidement aux principales pages KmerHosting, aux services, aux produits et aux ressources.',
        main: 'Pages principales',
        services: 'Services',
      }
    : {
        eyebrow: 'Navigation',
        title: 'Site map',
        subtitle: 'Browse the main KmerHosting pages, services and resources from one place.',
        main: 'Main pages',
        services: 'Services',
        ...(sitemapLabels as Record<string, Record<string, string>>)[locale],
        ...pageOverlay('sitemap', locale),
      }

  const resourcePages = [
    [benchmarksCopy(locale).title, '/benchmarks'],
    [shell.documentation, '/docs'],
    [shell.dash, 'https://dash.kmerhosting.com'],
    [shell.systemStatus, 'https://status.kmerhosting.com'],
    [shell.blog, 'https://kmerhosting.com/blog'],
    [shell.forum, 'https://forum.kmerhosting.com'],
  ] as const

  return (
    <main id="main-content" class="page-main">
      <section class="catalog-detail__hero" aria-labelledby="site-map-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="site-map-title" class="catalog-detail__title">{text.title}</h1>
            <p class="catalog-detail__subtitle">{text.subtitle}</p>
          </Column>
        </Grid>
      </section>

      <section class="section site-map" aria-label={text.title}>
        <Grid>
          <Column sm={4} md={8} lg={16}>
            <div class="site-map__grid">
              <LinkGroup title={text.main} links={primaryPages} locale={locale} />
              <LinkGroup title={shell.company} links={companyPages} locale={locale} />
              <LinkGroup title={shell.legal} links={[...legalPages, [abuseCopy(locale).title, '/abuse']]} locale={locale} />
              <LinkGroup title={shell.resources} links={resourcePages} locale={locale} />

              <Tile class="site-map__group site-map__group--wide">
                <h2>{text.services}</h2>
                <ul class="site-map__columns">
                  <For each={services}>{(item) => (
                    <li>
                      <Link href={localizedHref(`/services/${item.slug}`, locale)}>
                        {homeCatalogName(locale, item.slug, item.name)}
                      </Link>
                    </li>
                  )}</For>
                </ul>
              </Tile>
            </div>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata)
}
