// The three sentences of the domain search that take a value (lib/domain-search-i18n.ts has them
// in English and French only; other languages use the English ones). Kept apart so the browser
// can build them without loading every translation.
export type DomainSearchFormat = {
  rateLimited: (seconds: number) => string
  placeholderFor: (tld: string) => string
  bulkCount: (count: number, limit: number) => string
}

const en: DomainSearchFormat = {
  placeholderFor: (tld) => `Find your ${tld} domain, e.g. mybrand`,
  bulkCount: (count, limit) => `${count} / ${limit} domains`,
  rateLimited: (seconds) => `Too many searches. Try again in ${seconds} second${seconds === 1 ? '' : 's'}.`,
}

const fr: DomainSearchFormat = {
  placeholderFor: (tld) => `Trouvez votre domaine ${tld}, par ex. mamarque`,
  bulkCount: (count, limit) => `${count} / ${limit} domaines`,
  rateLimited: (seconds) => `Trop de recherches. Réessayez dans ${seconds} seconde${seconds === 1 ? '' : 's'}.`,
}

export function domainSearchFormat(locale: string): DomainSearchFormat {
  return locale === 'fr' ? fr : en
}
