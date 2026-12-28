import { normalizeLocale, SUPPORTED_LOCALES } from '@/lib/locales'
import type { Metadata } from '@/seo/metadata'
import { request } from '@/request'

export const siteUrl = 'https://kmerhosting.com'
export const siteName = 'KmerHosting'
export const brandColor = '#1A73E8'
export const organizationId = `${siteUrl}/#organization`
export const defaultOgImage = { url: '/brand/og-kmerhosting-2026.png', width: 1200, height: 630, alt: 'KmerHosting' }

const localeSet = new Set<string>(SUPPORTED_LOCALES)

// Open Graph wants language_TERRITORY. Each site locale maps to the territory its copy is written for.
const ogLocales: Record<string, string> = {
  en: 'en_US', fr: 'fr_FR', es: 'es_ES', pt: 'pt_PT', de: 'de_DE', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW', ar: 'ar_AR', hi: 'hi_IN',
  bn: 'bn_IN', id: 'id_ID', ja: 'ja_JP', ru: 'ru_RU', it: 'it_IT', ko: 'ko_KR', tr: 'tr_TR', vi: 'vi_VN',
  ur: 'ur_PK', nl: 'nl_NL', pl: 'pl_PL', fa: 'fa_IR',
  ta: 'ta_IN', te: 'te_IN', mr: 'mr_IN', gu: 'gu_IN', pa: 'pa_IN',
}

export function ogLocale(locale: string) {
  return ogLocales[locale] ?? locale.replace('-', '_')
}

export function unlocalizedPath(pathname: string) {
  const safe = pathname.startsWith('/') ? pathname : `/${pathname}`
  const segments = safe.split('/')
  if (localeSet.has(segments[1] || '')) {
    const rest = segments.slice(2).join('/')
    return rest ? `/${rest}` : '/'
  }
  return safe || '/'
}

export function localizedUrl(locale: string, pathname: string) {
  const suffix = pathname === '/' ? '' : pathname
  return locale === 'en' ? `${siteUrl}${suffix || '/'}` : `${siteUrl}/${locale}${suffix}`
}

/** hreflang alternates for one unlocalized path: every site locale plus x-default (English). */
export function languageAlternates(pathname: string) {
  const languages: Record<string, string> = Object.fromEntries(SUPPORTED_LOCALES.map((code) => [code, localizedUrl(code, pathname)]))
  return { ...languages, 'x-default': localizedUrl('en', pathname) }
}

export function requestLocale() {
  return normalizeLocale(request().locale) || 'en'
}

export type SeoText = { title?: string; description?: string }

/** Title and description of a translated page from the heading and introduction it already shows. */
export function pageSeo(locale: string, title: string, description?: string): SeoText | undefined {
  if (locale === 'en') return undefined
  return { title: title.trim().replace(/[.。．।۔]+$/u, ''), description }
}

type LocalizedMetadataOptions = {
  /**
   * Unlocalized path that is the canonical address of this page, when it differs from the requested
   * path (for example a catalog page whose canonical address is a top-level landing page).
   */
  canonicalPath?: string
}

function plainTitle(title: Metadata['title']): string | undefined {
  if (!title) return undefined
  if (typeof title === 'string') return title
  if ('absolute' in title && title.absolute) return title.absolute
  if ('default' in title) return title.default
  return undefined
}

// English search descriptions of the pages whose own introduction is too long for a results page.
// The other languages keep their translated text.
const searchDescriptions: Record<string, string> = {
  '/services': 'Shared, Reseller, VPS (LXC), Database Hosting, domains and Email Hosting from KmerHosting, with prices in USD.',
  '/reseller-hosting': 'Start your own hosting business with a white-label DirectAdmin reseller account, from Launch to Unlimited.',
  '/partners': 'Resell DirectAdmin Reseller Hosting and Reseller VPS under your brand, with a 15% to 30% discount on every order and renewal.',
  '/benchmarks': 'KmerHosting VPS next to seven large providers: official prices, what is included and speeds measured on our servers.',
  '/services/php-hosting': 'PHP hosting with DirectAdmin or cPanel: PHP version selection, databases and application controls.',
  '/services/python-hosting': 'Python hosting on cPanel: Python CLI, pip, the CloudLinux Python Selector and development tools.',
  '/services/database-hosting': 'PostgreSQL, MariaDB, MongoDB, Redis or SQLite in an isolated container, with TLS, an IP allowlist and daily backups.',
  '/services/ssl-certificates': 'Free SSL with every KmerHosting hosting plan and VPS: AutoSSL in cPanel and DirectAdmin, Let’s Encrypt on LXC VPS.',
}

/**
 * Metadata for a subpage with a canonical URL, hreflang alternates, Open Graph and Twitter card
 * tags that follow the page locale. Pass `translate` to replace the English title and description
 * when the page has translated copy.
 *
 * As in Next.js, a page's openGraph and twitter objects replace the root layout's instead of being
 * merged, so every page gets the complete set here (site name, image, locale).
 */
export function localizedMetadata(
  base: Metadata,
  translate?: (locale: string) => SeoText | undefined,
  options: LocalizedMetadataOptions = {},
): Metadata {
  const info = request()
  const locale = normalizeLocale(info.locale) || 'en'
  const pathname = options.canonicalPath ?? unlocalizedPath(info.pathname || '/')
  const canonical = localizedUrl(locale, pathname)
  const text = translate?.(locale) || {}
  const title = text.title ?? base.title
  const description = text.description ?? (locale === 'en' ? searchDescriptions[pathname] : undefined) ?? base.description ?? undefined
  const baseOg = base.openGraph ?? {}
  const socialTitle = text.title ?? plainTitle(baseOg.title) ?? plainTitle(title)
  const socialDescription = text.description ?? (locale === 'en' ? searchDescriptions[pathname] : undefined) ?? baseOg.description ?? description
  const images = baseOg.images ?? [defaultOgImage]
  return {
    ...base,
    title,
    description,
    alternates: { canonical, languages: languageAlternates(pathname) },
    openGraph: {
      ...baseOg,
      type: 'website',
      siteName,
      locale: ogLocale(locale),
      url: canonical,
      title: socialTitle,
      description: socialDescription,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      images: [defaultOgImage.url],
    },
  }
}
