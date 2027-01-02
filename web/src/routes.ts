// Every page of the site, by its path without a locale prefix (the app/ directory of the
// Next.js site). The Rust server serves the prerendered file of each path in each language.
import type { PageModule } from '@/page'
import * as home from '@/pages/home'
import * as aboutPage from '@/pages/about'
import * as abusePage from '@/pages/abuse'
import * as migratePage from '@/pages/migrate'
import * as acceptableUsePage from '@/pages/acceptable-use'
import * as accountDeletionPage from '@/pages/account-deletion'
import * as affiliatesPage from '@/pages/affiliates'
import * as affiliatesApplyPage from '@/pages/affiliates_apply'
import * as aiUsagePage from '@/pages/ai-usage'
import * as careersPage from '@/pages/careers'
import * as changelogPage from '@/pages/changelog'
import * as benchmarksPage from '@/pages/benchmarks'
import * as comparePage from '@/pages/compare'
import * as cookiesPage from '@/pages/cookies'
import * as domainRegistrationPage from '@/pages/domain-registration'
import * as emailHostingPage from '@/pages/email-hosting'
import * as faqPage from '@/pages/faq'
import * as helpPage from '@/pages/help'
import * as infrastructurePage from '@/pages/infrastructure'
import * as integrationsPage from '@/pages/integrations'
import * as legalPage from '@/pages/legal'
import * as partnersPage from '@/pages/partners'
import * as partnersApplyPage from '@/pages/partners_apply'
import * as pricingPage from '@/pages/pricing'
import * as privacyPage from '@/pages/privacy'
import * as referralPage from '@/pages/referral'
import * as refundPage from '@/pages/refund'
import * as resellerHostingPage from '@/pages/reseller-hosting'
import * as securityPage from '@/pages/security'
import * as servicesPage from '@/pages/services'
import * as sharedHostingPage from '@/pages/shared-hosting'
import * as sitemapPage from '@/pages/sitemap'
import * as slaPage from '@/pages/sla'
import * as supportPage from '@/pages/support'
import * as termsPage from '@/pages/terms'
import * as thirdPartyNoticesPage from '@/pages/third-party-notices'
import * as trademarkGuidelinesPage from '@/pages/trademark-guidelines'
import * as verifyInvoicePage from '@/pages/verify-invoice'
import * as vpsHostingPage from '@/pages/vps-hosting'
import * as serviceDetail from '@/pages/services_slug'
import { services as catalogServices } from '@/lib/catalog'
import * as notFound from '@/pages/not-found'
import * as error from '@/pages/error'
import * as maintenance from '@/pages/maintenance'

const staticPages: Record<string, PageModule> = {
  '/': home,
  '/about': aboutPage,
  '/abuse': abusePage,
  '/migrate': migratePage,
  '/acceptable-use': acceptableUsePage,
  '/account-deletion': accountDeletionPage,
  '/affiliates': affiliatesPage,
  '/affiliates/apply': affiliatesApplyPage,
  '/ai-usage': aiUsagePage,
  '/careers': careersPage,
  '/changelog': changelogPage,
  '/benchmarks': benchmarksPage,
  '/compare': comparePage,
  '/cookies': cookiesPage,
  '/domain-registration': domainRegistrationPage,
  '/email-hosting': emailHostingPage,
  '/faq': faqPage,
  '/help': helpPage,
  '/infrastructure': infrastructurePage,
  '/integrations': integrationsPage,
  '/legal': legalPage,
  '/partners': partnersPage,
  '/partners/apply': partnersApplyPage,
  '/pricing': pricingPage,
  '/privacy': privacyPage,
  '/referral': referralPage,
  '/refund': refundPage,
  '/reseller-hosting': resellerHostingPage,
  '/security': securityPage,
  '/services': servicesPage,
  '/shared-hosting': sharedHostingPage,
  '/sitemap': sitemapPage,
  '/sla': slaPage,
  '/support': supportPage,
  '/terms': termsPage,
  '/third-party-notices': thirdPartyNoticesPage,
  '/trademark-guidelines': trademarkGuidelinesPage,
  '/verify-invoice': verifyInvoicePage,
  '/vps-hosting': vpsHostingPage,
}

/** Pages with a dynamic segment, and the values they are prerendered for. */
const dynamicPages: { pattern: RegExp; param: string; module: PageModule; values: () => string[]; prefix: string }[] = [
  { pattern: /^\/services\/([^/]+)$/, param: 'slug', module: serviceDetail, values: () => catalogServices.map((item) => item.slug), prefix: '/services/' },
]

/** Pages the server uses on its own: 404, 500 and the maintenance screen. */
export const specialPages: Record<string, PageModule> = {
  '/_not-found': notFound,
  '/_error': error,
  '/_maintenance': maintenance,
}

export function routeList(): string[] {
  return [...Object.keys(staticPages), ...dynamicPages.flatMap((page) => page.values().map((value) => `${page.prefix}${value}`)), ...Object.keys(specialPages)]
}

export function resolvePage(path: string): { module: PageModule; params: Record<string, string>; found: boolean } {
  const special = specialPages[path]
  if (special) return { module: special, params: {}, found: path !== '/_not-found' }
  const page = staticPages[path]
  if (page) return { module: page, params: {}, found: true }
  for (const dynamic of dynamicPages) {
    const match = path.match(dynamic.pattern)
    if (match && dynamic.values().includes(match[1])) return { module: dynamic.module, params: { [dynamic.param]: match[1] }, found: true }
  }
  return { module: notFound, params: {}, found: false }
}
