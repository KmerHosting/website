import { normalizeLocale, type KmerLocale } from '@kmerhosting/i18n'

// What a Next.js page read from the request headers (x-kh-locale, x-kh-pathname set by proxy.ts).
// Pages are rendered one at a time and synchronously, so the renderer sets it before each page
// and every component reads the same values, as with next/headers.
export type RequestInfo = {
  /** Page locale. */
  locale: KmerLocale
  /** Path of the page without a locale prefix, for example "/pricing". */
  pathname: string
  /** Dynamic segments of the route, for example { slug: 'free-vps' } for /services/[slug]. */
  params?: Record<string, string>
}

let current: RequestInfo = { locale: 'en', pathname: '/' }

export function setRequest(info: RequestInfo) {
  current = { locale: normalizeLocale(info.locale) || 'en', pathname: info.pathname || '/', params: info.params ?? {} }
}

export function request(): RequestInfo {
  return current
}

export function requestLocale(): KmerLocale {
  return current.locale
}

export function requestParams(): Record<string, string> {
  return current.params ?? {}
}
