import { normalizeLocale, type KmerLocale } from '@/lib/locales'

/** Path without its locale prefix ("/fr/pricing" → "/pricing"). */
export function stripLocale(pathname: string) {
  const segments = pathname.split('/')
  const first = normalizeLocale(segments[1])
  if (!first) return pathname || '/'
  const rest = segments.slice(2).join('/')
  return rest ? `/${rest}` : '/'
}

/** The docs platform has no Persian, Urdu or Punjabi: those readers get the English docs. */
const withoutDocs = new Set<KmerLocale>(['en', 'fa', 'ur', 'pa'])

/** Docs in the language of the page. The generated API reference is in English only. */
export function docsHref(href: string, locale: KmerLocale) {
  if (withoutDocs.has(locale) || href.startsWith('/docs/api-reference')) return href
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
