import { normalizeLocale, type KmerLocale } from '@/lib/locales'

/** Path without its locale prefix ("/fr/pricing" → "/pricing"). */
export function stripLocale(pathname: string) {
  const segments = pathname.split('/')
  const first = normalizeLocale(segments[1])
  if (!first) return pathname || '/'
  const rest = segments.slice(2).join('/')
  return rest ? `/${rest}` : '/'
}

/** Docs exist in English and Chinese; the developer pages are in English only. */
export function docsHref(href: string, locale: KmerLocale) {
  if ((locale !== 'zh-Hans' && locale !== 'zh-Hant') || href.startsWith('/docs/developer')) return href
  return href.replace(/^\/docs(?=\/|$)/, `/docs/${locale}`)
}

/** Link to a page of the site in a language, as the header builds them. */
export function localizedHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  if (href === '/docs' || href.startsWith('/docs/')) return docsHref(href, locale)
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const path = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  const bare = stripLocale(path || '/')
  if (locale === 'en') return `${bare}${hash}`
  return `/${locale}${bare === '/' ? '/' : bare}${hash}`
}
