import sitemapLabels from './i18n/sitemap-labels.json'

export function sitemapTitle(locale: string) {
  if (locale === 'fr') return 'Plan du site'
  return (sitemapLabels as Record<string, { title?: string }>)[locale]?.title ?? 'Site map'
}
