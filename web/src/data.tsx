// Files the build writes next to the pages for the Rust server: the API catalog, llms.txt,
// llms-full.txt and what the language suggestion card needs.
import { NoHydration, renderToString } from 'solid-js/web'
import { SUPPORTED_LOCALES, type KmerLocale } from '@kmerhosting/i18n'
import { services } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { buildLlmsFullTxt, buildLlmsTxt } from '@/lib/llms'
import { liveServices } from '@/lib/live-catalog'
import { byCountry, LANGUAGE_HINT_COOKIE } from '@/lib/language-suggestion'
import { LanguageSuggestionCard, LanguageSuggestionOption } from '@/components/language-suggestion'

/** Body of GET /api/v1/catalog/offers (app/api/v1/catalog/offers/route.ts): the static catalog. */
export function catalogOffersJson() {
  return JSON.stringify({
    status: 'ok',
    services: services.map(({ slug, name, shortDescription, externalUrl, status }) => ({
      slug,
      name,
      shortDescription,
      status: getCatalogStatus({ slug, status }),
      externalUrl: externalUrl ?? null,
    })),
  })
}

export function llmsTxt() {
  return buildLlmsTxt(liveServices())
}

export function llmsFullTxt() {
  return buildLlmsFullTxt(liveServices())
}

/** Placeholder the Rust server replaces with the option's address (HTML-escaped). */
const HREF = '{{href}}'

/**
 * What the Rust server needs to print the language suggestion card: the country lists, and the
 * card's HTML split in pieces: the start and end for each page language, one <li> per language.
 */
export function languageSuggestionData() {
  const fragments = Object.fromEntries(SUPPORTED_LOCALES.map((locale) => {
    const html = renderToString(() => <NoHydration><LanguageSuggestionCard locale={locale} options={[]} /></NoHydration>)
    const cut = html.indexOf('</ul>')
    return [locale, { start: html.slice(0, cut), end: html.slice(cut) }]
  }))
  const options = Object.fromEntries(SUPPORTED_LOCALES.map((code) => [code, renderToString(() => <NoHydration><LanguageSuggestionOption code={code as KmerLocale} href={HREF} /></NoHydration>)]))
  return { cookie: LANGUAGE_HINT_COOKIE, byCountry, supported: SUPPORTED_LOCALES, fragments, options }
}
