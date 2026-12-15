import { normalizeLocale, type KmerLocale } from '@kmerhosting/i18n'

/** Path without its locale prefix ("/fr/pricing" → "/pricing"). */
export function stripLocale(pathname: string) {
  const segments = pathname.split('/')
  const first = normalizeLocale(segments[1])
  if (!first) return pathname || '/'
  const rest = segments.slice(2).join('/')
  return rest ? `/${rest}` : '/'
}

/** Link to a page of the site in a language (docs stay unprefixed), as the header builds them. */
export function localizedHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  if (href === '/docs' || href.startsWith('/docs/')) return href
  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const path = hashIndex >= 0 ? href.slice(0, hashIndex) : href
  const bare = stripLocale(path || '/')
  if (locale === 'en') return `${bare}${hash}`
  return `/${locale}${bare === '/' ? '/' : bare}${hash}`
}
