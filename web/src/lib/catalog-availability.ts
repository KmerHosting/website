import { findLiveCatalogItem } from '@/lib/live-catalog'
import type { CatalogItem, CatalogStatus } from '@/lib/catalog'

export function getCatalogStatus(item: Pick<CatalogItem, 'slug' | 'status'>): CatalogStatus {
  return item.status ?? 'available'
}

/**
 * Live availability (Free Hosting and Free VPS open or closed) from the public dashboard
 * catalog. Falls back to the static status on any error or unexpected shape.
 */
export function getLiveCatalogStatus(item: Pick<CatalogItem, 'slug' | 'status'>): CatalogStatus {
  return getCatalogStatus(findLiveCatalogItem(item.slug) ?? item)
}
