import { normalizeLocale } from '@kmerhosting/i18n'
import { applyOverlay, type Overlay } from './i18n-overlay'
import domainSearchTranslations from './i18n/domain-search.json'

export type DomainSearchCopy = {
  searchLabel: string
  placeholder: string
  searchButton: string
  searching: string
  resultsLabel: string
  available: string
  taken: string
  unknown: string
  unsupported: string
  premium: string
  perYear: string
  renewal: string
  register: string
  invalidInput: string
  rateLimited: (seconds: number) => string
  serviceUnavailable: string
  networkError: string
  searchHint: string
  placeholderFor: (tld: string) => string
  clear: string
  bulkSearch: string
  singleSearch: string
  bulkLabel: string
  bulkPlaceholder: string
  bulkCount: (count: number, limit: number) => string
  extensionsLabel: string
  apiEyebrow: string
  apiTitle: string
  apiSubtitle: string
  apiStepSingle: string
  apiStepBulk: string
  apiStepScript: string
  apiNotesTitle: string
  apiNotes: string[]
  apiDocsLink: string
  apiReferenceLink: string
}

const en: DomainSearchCopy = {
  placeholderFor: (tld) => `Find your ${tld} domain, e.g. mybrand`,
  clear: 'Clear',
  bulkSearch: 'Bulk search',
  singleSearch: 'Single search',
  bulkLabel: 'Domain names to check',
  bulkPlaceholder: 'One name per line, e.g.\nmybrand.com\nmyshop.net\nmyproject',
  bulkCount: (count, limit) => `${count} / ${limit} domains`,
  extensionsLabel: 'Popular extensions',
  searchLabel: 'Search for a domain name',
  placeholder: 'Find your domain, e.g. mybrand or mybrand.com',
  searchButton: 'Search',
  searching: 'Checking availability…',
  resultsLabel: 'Domain search results',
  available: 'Available',
  taken: 'Taken',
  unknown: 'Unknown',
  unsupported: 'Not supported',
  premium: 'Premium',
  perYear: '/ year',
  renewal: 'renews at',
  register: 'Register',
  invalidInput: 'Enter a valid domain name, such as mybrand or mybrand.com.',
  rateLimited: (seconds) => `Too many searches. Try again in ${seconds} second${seconds === 1 ? '' : 's'}.`,
  serviceUnavailable: 'Domain search is temporarily unavailable. Please try again shortly.',
  networkError: 'Could not reach the domain search service. Check your connection and try again.',
  searchHint: 'Prices are live. Registration is completed in the KmerHosting dashboard.',
  apiEyebrow: 'Developers',
  apiTitle: 'Use the free domain search API',
  apiSubtitle: 'The same search used above is a public, read-only API. No account and no API key are needed.',
  apiStepSingle: '1. Check one domain',
  apiStepBulk: '2. Check several domains at once',
  apiStepScript: '3. Call it from JavaScript',
  apiNotesTitle: 'Good to know',
  apiNotes: [
    'Up to 20 unique domains per request.',
    'Each IP address can make 20 requests per 60 seconds. A 429 response includes a Retry-After header.',
    'Results include availability (registrar.status), the live price and renewal/transfer prices.',
    'The API only checks availability. Register and manage domains in the KmerHosting dashboard.',
  ],
  apiDocsLink: 'Read the full documentation',
  apiReferenceLink: 'Open the API reference',
}

const fr: DomainSearchCopy = {
  placeholderFor: (tld) => `Trouvez votre domaine ${tld}, par ex. mamarque`,
  clear: 'Effacer',
  bulkSearch: 'Recherche groupée',
  singleSearch: 'Recherche simple',
  bulkLabel: 'Noms de domaine à vérifier',
  bulkPlaceholder: 'Un nom par ligne, par ex.\nmamarque.com\nmaboutique.net\nmonprojet',
  bulkCount: (count, limit) => `${count} / ${limit} domaines`,
  extensionsLabel: 'Extensions populaires',
  searchLabel: 'Rechercher un nom de domaine',
  placeholder: 'Trouvez votre domaine, ex. mamarque ou mamarque.com',
  searchButton: 'Rechercher',
  searching: 'Vérification de la disponibilité…',
  resultsLabel: 'Résultats de la recherche de domaine',
  available: 'Disponible',
  taken: 'Indisponible',
  unknown: 'Inconnu',
  unsupported: 'Non pris en charge',
  premium: 'Premium',
  perYear: '/ an',
  renewal: 'renouvellement à',
  register: 'Enregistrer',
  invalidInput: 'Saisissez un nom de domaine valide, comme mamarque ou mamarque.com.',
  rateLimited: (seconds) => `Trop de recherches. Réessayez dans ${seconds} seconde${seconds === 1 ? '' : 's'}.`,
  serviceUnavailable: 'La recherche de domaine est momentanément indisponible. Réessayez dans un instant.',
  networkError: 'Impossible de joindre le service de recherche. Vérifiez votre connexion et réessayez.',
  searchHint: 'Les prix sont en temps réel. L’enregistrement se termine dans le tableau de bord KmerHosting.',
  apiEyebrow: 'Développeurs',
  apiTitle: 'Utilisez l’API gratuite de recherche de domaine',
  apiSubtitle: 'La recherche ci-dessus repose sur une API publique en lecture seule. Aucun compte ni clé API n’est nécessaire.',
  apiStepSingle: '1. Vérifier un domaine',
  apiStepBulk: '2. Vérifier plusieurs domaines à la fois',
  apiStepScript: '3. L’appeler depuis JavaScript',
  apiNotesTitle: 'À savoir',
  apiNotes: [
    'Jusqu’à 20 domaines uniques par requête.',
    'Chaque adresse IP peut effectuer 20 requêtes par période de 60 secondes. Une réponse 429 inclut l’en-tête Retry-After.',
    'Les résultats incluent la disponibilité (registrar.status), le prix actuel et les prix de renouvellement et de transfert.',
    'L’API vérifie uniquement la disponibilité. Enregistrez et gérez vos domaines dans le tableau de bord KmerHosting.',
  ],
  apiDocsLink: 'Lire la documentation complète',
  apiReferenceLink: 'Ouvrir la référence de l’API',
}

export function domainSearchCopy(locale: unknown): DomainSearchCopy {
  const code = normalizeLocale(locale) || 'en'
  return code === 'fr' ? fr : applyOverlay(en, (domainSearchTranslations as Record<string, Overlay>)[code])
}
