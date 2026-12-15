import type { KmerLocale } from '@kmerhosting/i18n'
import { applyOverlay, type Overlay } from './i18n-overlay'
import manualsTranslations from './i18n/manuals.json'

// Copy of the "Download (PDF)" buttons and the language-choice modal (components/manual-download.tsx).
// English and French are written here; the other languages come from lib/i18n/manuals.json.
// The language names inside the modal ("English", "Français") are never translated.

export type ManualKey = 'pricing' | 'partners' | 'guide'

export type ManualsCopy = {
  button: Record<ManualKey, string>
  name: Record<ManualKey, string>
  chooseLanguage: string
  pages: string
  megabytes: string
  cancel: string
  close: string
}

const en: ManualsCopy = {
  button: {
    pricing: 'Download the price list (PDF)',
    partners: 'Download the Partner Program guide (PDF)',
    guide: 'Download the user guide (PDF)',
  },
  name: {
    pricing: 'Price list 2026',
    partners: 'Partner Program guide',
    guide: 'User guide',
  },
  chooseLanguage: 'Choose a language',
  pages: '{count} pages',
  megabytes: '{size} MB',
  cancel: 'Cancel',
  close: 'Close',
}

const fr: ManualsCopy = {
  button: {
    pricing: 'Télécharger la grille tarifaire (PDF)',
    partners: 'Télécharger le guide du Programme Partenaires (PDF)',
    guide: 'Télécharger le guide utilisateur (PDF)',
  },
  name: {
    pricing: 'Grille tarifaire 2026',
    partners: 'Guide du Programme Partenaires',
    guide: 'Guide utilisateur',
  },
  chooseLanguage: 'Choisissez une langue',
  pages: '{count} pages',
  megabytes: '{size} Mo',
  cancel: 'Annuler',
  close: 'Fermer',
}

export function manualsCopy(locale: KmerLocale | string): ManualsCopy {
  if (locale === 'fr') return fr
  return applyOverlay(en, (manualsTranslations as Record<string, Overlay>)[locale])
}
