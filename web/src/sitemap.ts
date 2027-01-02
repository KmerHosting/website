// Entries of /sitemap.xml (app/sitemap.ts of the Next.js site): every page in every language,
// with its language versions. scripts/prerender.ts dates each entry (scripts/page-dates.ts) and
// writes the XML. The source files date only pages that have no recorded date.
import { SUPPORTED_LOCALES } from '@/lib/locales'
import { services } from '@/lib/catalog'
import { canonicalLandingFor, serviceLandings } from '@/lib/service-landing'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { languageAlternates, localizedUrl } from '@/lib/seo-metadata'

export type ChangeFrequency = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'

export type SitemapEntry = {
  path: string
  changeFrequency: ChangeFrequency
  priority: number
  /** Source files (from the repository root) whose last commit dates the page. */
  sources: string[]
}

const catalogSources = ['web/src/lib/catalog.ts', 'web/src/lib/catalog-display.ts', 'web/src/components/catalog-detail-page.tsx']

function pageFile(path: string) {
  // Nested pages are flat files: /affiliates/apply -> pages/affiliates_apply.tsx.
  return path === '/' ? 'web/src/pages/home.tsx' : `web/src/pages/${path.slice(1).replaceAll('/', '_')}.tsx`
}

function page(path: string, changeFrequency: ChangeFrequency, priority: number, extra: string[] = []): SitemapEntry {
  return { path, changeFrequency, priority, sources: [pageFile(path), ...extra] }
}

export function sitemapEntries(): SitemapEntry[] {
  return [
    page('/', 'daily', 1, ['web/src/components/sections', 'web/src/lib/home-i18n.ts', ...catalogSources]),
    page('/pricing', 'daily', 0.95, ['web/src/components/sections/home-pricing-section.tsx', ...catalogSources]),
    page('/services', 'daily', 0.95, catalogSources),
    ...serviceLandings.map((landing) => page(`/${landing.path}`, 'weekly', 0.95, ['web/src/components/service-landing-page.tsx', 'web/src/lib/service-landing.ts', ...catalogSources])),
    page('/integrations', 'weekly', 0.85),
    page('/about', 'monthly', 0.3),
    page('/partners', 'monthly', 0.7),
    page('/partners/apply', 'monthly', 0.6),
    page('/affiliates', 'monthly', 0.6),
    page('/affiliates/apply', 'monthly', 0.5),
    page('/referral', 'monthly', 0.6),
    page('/faq', 'monthly', 0.8, ['web/src/lib/i18n/faq.json']),
    page('/support', 'monthly', 0.8),
    page('/help', 'weekly', 0.9),
    page('/sitemap', 'weekly', 0.5),
    page('/changelog', 'weekly', 0.7, ['CHANGELOG.md']),
    page('/security', 'monthly', 0.7),
    page('/careers', 'monthly', 0.4),
    page('/compare', 'weekly', 0.8),
    page('/benchmarks', 'monthly', 0.8, ['web/src/lib/benchmarks.ts', 'web/src/lib/i18n/benchmarks.json']),
    page('/infrastructure', 'monthly', 0.8),
    page('/sla', 'monthly', 0.8),
    page('/abuse', 'yearly', 0.5, ['web/src/components/abuse-report-form.tsx', 'web/src/lib/abuse-i18n.ts', 'web/src/lib/i18n/abuse.json']),
    page('/migrate', 'monthly', 0.8, ['web/src/pages/migrate.tsx', 'web/src/components/migrate-form.tsx', 'web/src/lib/i18n/migrate.json']),
    page('/legal', 'yearly', 0.6),
    page('/privacy', 'yearly', 0.6, ['web/src/lib/legal-policies.ts']),
    page('/account-deletion', 'yearly', 0.4, ['web/src/lib/legal-policies.ts']),
    page('/terms', 'yearly', 0.6, ['web/src/lib/legal-policies.ts']),
    page('/acceptable-use', 'yearly', 0.6, ['web/src/lib/legal-policies.ts']),
    page('/refund', 'yearly', 0.6, ['web/src/lib/legal-policies.ts']),
    page('/cookies', 'yearly', 0.4, ['web/src/lib/legal-policies.ts']),
    page('/ai-usage', 'yearly', 0.4, ['web/src/lib/legal-policies.ts']),
    page('/trademark-guidelines', 'yearly', 0.4),
    page('/third-party-notices', 'yearly', 0.4),
    // A catalog entry whose family has a single entry is canonical at its landing page, which is
    // already listed above, so only the other entries are added here.
    ...services
      .filter((item) => !canonicalLandingFor(item.slug))
      .map((item): SitemapEntry => {
        const status = getCatalogStatus(item)
        return {
          path: `/services/${item.slug}`,
          changeFrequency: status === 'out-of-stock' ? 'daily' : status === 'coming-soon' ? 'monthly' : 'weekly',
          priority: status === 'out-of-stock' ? 0.6 : status === 'coming-soon' ? 0.3 : 0.9,
          sources: ['web/src/pages/services_slug.tsx', ...catalogSources],
        }
      }),
  ]
}

function xmlEscape(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export function sitemapPaths() {
  return sitemapEntries().map((entry) => entry.path)
}

/** The sitemap in the format Next.js wrote it, given each entry's modification date per language. */
export function sitemapXml(lastModified: (entry: SitemapEntry, locale: string) => Date) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
  for (const entry of sitemapEntries()) {
    const languages = languageAlternates(entry.path)
    for (const locale of SUPPORTED_LOCALES) {
      lines.push('<url>')
      lines.push(`<loc>${xmlEscape(localizedUrl(locale, entry.path))}</loc>`)
      for (const [lang, href] of Object.entries(languages)) lines.push(`<xhtml:link rel="alternate" hreflang="${lang}" href="${xmlEscape(href)}" />`)
      lines.push(`<lastmod>${lastModified(entry, locale).toISOString()}</lastmod>`)
      lines.push(`<changefreq>${entry.changeFrequency}</changefreq>`)
      lines.push(`<priority>${entry.priority}</priority>`)
      lines.push('</url>')
    }
  }
  lines.push('</urlset>')
  return `${lines.join('\n')}\n`
}
