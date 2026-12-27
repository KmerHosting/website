import { normalizeLocale } from '@/lib/locales'
import texts from '@/lib/i18n/support-hours.json'

/** When support answers. The About page, the support page and the FAQ all use these sentences. */
export type SupportHours = { email: string; chat: string; sunday: string }

export function supportHours(locale: string | null | undefined): SupportHours {
  return (texts as Record<string, SupportHours>)[normalizeLocale(locale) ?? 'en'] ?? texts.en
}
