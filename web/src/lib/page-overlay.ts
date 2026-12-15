import type { Overlay } from '@/lib/i18n-overlay'
import { pagesByLocale } from '@/lib/i18n/pages'

// The translation table of one small page for one language (empty for English and French).
export function pageOverlay(page: string, locale: string): Overlay | undefined {
  return pagesByLocale[locale]?.[page] as Overlay | undefined
}
