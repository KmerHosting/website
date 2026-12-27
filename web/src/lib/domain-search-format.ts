// The three sentences of the domain search that take a value. The page sends the templates in its own
// language, so the browser fills them without loading every translation.
import type { DomainSearchCopy } from '@/lib/domain-search-i18n'

type Templates = Pick<DomainSearchCopy, 'placeholderTemplate' | 'bulkTemplate' | 'rateTemplate'>

export function domainSearchFormat(copy: Templates) {
  return {
    placeholderFor: (tld: string) => copy.placeholderTemplate.replace('{tld}', tld),
    bulkCount: (count: number, limit: number) => copy.bulkTemplate.replace('{count}', String(count)).replace('{limit}', String(limit)),
    rateLimited: (seconds: number) => copy.rateTemplate.replace('{seconds}', String(seconds)),
  }
}
