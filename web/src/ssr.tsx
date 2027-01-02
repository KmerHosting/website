// Server entry, used at build time by scripts/prerender.ts: renders one page of the site, in one
// language, to a complete HTML document.
import { generateHydrationScript, NoHydration, renderToString } from 'solid-js/web'
import type { KmerLocale } from '@/lib/locales'
import { Body, bodyAttributes, htmlAttributes, rootMetadata } from '@/document'
import { resetIslands } from '@/island'
import { resolvePage } from '@/routes'
import { setRequest } from '@/request'
import { mergeMetadata, renderHead } from '@/seo/metadata'

export { routeList, specialPages } from '@/routes'
export { applyLivePayload, fetchLivePayload, getLiveServices, livePriceMap, setLiveServices, withAvailability } from '@/lib/live-catalog'
export { services } from '@/lib/catalog'

export type RenderOptions = {
  /** Path without a locale prefix, for example "/pricing". */
  path: string
  locale: KmerLocale
  /** <link> and <script> tags of the client build. */
  assets: string
  faviconHash: string
}

export function renderPage(options: RenderOptions): { html: string; found: boolean } {
  const resolved = resolvePage(options.path)
  setRequest({ locale: options.locale, pathname: options.path, params: resolved.params })
  resetIslands()
  const Page = resolved.module.default
  const meta = mergeMetadata(rootMetadata(options.locale, options.path), resolved.module.meta?.() ?? {})
  const body = renderToString(() => (
    <NoHydration>
      <Body locale={options.locale} pathname={options.path}>
        <Page />
      </Body>
    </NoHydration>
  ))
  const head = renderHead(meta, { faviconHash: options.faviconHash, assets: options.assets + generateHydrationScript() })
  const html = `<!DOCTYPE html><html ${htmlAttributes(options.locale)}><head>${head}</head><body ${bodyAttributes(options.locale, options.path)}>${body}</body></html>`
  return { html, found: resolved.found }
}
export { catalogOffersJson, llmsTxt, llmsFullTxt, languageSuggestionData } from '@/data'
export { sitemapPaths, sitemapXml } from '@/sitemap'
