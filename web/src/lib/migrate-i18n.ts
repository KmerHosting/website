// Copy of kmerhosting.com/migrate, one table per language with the same keys as English
// (scripts/test-migrate.ts checks that none is missing).
import translations from '@/lib/i18n/migrate.json'

export type MigrateCopy = (typeof translations)['en']

export function migrateCopy(locale: string): MigrateCopy {
  return { ...translations.en, ...(translations as Record<string, Partial<MigrateCopy>>)[locale] }
}
