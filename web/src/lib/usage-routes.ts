// Names of the pages and links in the usage statistics (lib/usage-events.ts). Fixed tables only:
// an address is never sent, and what is not in a table is not counted. scripts/test-tracking.ts
// checks every page and every control of the built site, and writes docs/tracking-registry.json.

/** The 26 languages of the site, without the texts of lib/locales.ts: /visits.js stays small. */
export const LANGUAGES: readonly string[] = ['en', 'fr', 'es', 'pt', 'de', 'zh-Hans', 'zh-Hant', 'ar', 'hi', 'bn', 'id', 'ja', 'ru', 'it', 'ko', 'tr', 'vi', 'ur', 'nl', 'pl', 'fa', 'ta', 'te', 'mr', 'gu', 'pa']

const PAGES: Record<string, string> = {
  '/': 'home', '/about': 'about', '/abuse': 'abuse', '/account-deletion': 'account-deletion', '/affiliates': 'affiliates',
  '/affiliates/apply': 'affiliates.apply', '/acceptable-use': 'legal.acceptable-use', '/ai-usage': 'legal.ai-usage', '/benchmarks': 'benchmarks', '/careers': 'careers',
  '/changelog': 'changelog', '/compare': 'compare', '/cookies': 'legal.cookies', '/domain-registration': 'plans.domains',
  '/email-hosting': 'plans.email', '/faq': 'faq', '/help': 'help', '/infrastructure': 'infrastructure', '/integrations': 'integrations',
  '/legal': 'legal', '/migrate': 'migrate', '/partners': 'partners', '/partners/apply': 'partners.apply', '/pricing': 'pricing',
  '/privacy': 'legal.privacy', '/referral': 'referral', '/refund': 'legal.refund', '/reseller-hosting': 'plans.reseller',
  '/security': 'security', '/services': 'services', '/shared-hosting': 'plans.shared', '/sitemap': 'sitemap', '/sla': 'sla',
  '/support': 'support', '/terms': 'legal.terms', '/third-party-notices': 'legal.third-party-notices',
  '/trademark-guidelines': 'legal.trademarks', '/vps-hosting': 'plans.vps',
}

const PRODUCTS: Record<string, string> = {
  'shared-hosting-directadmin': 'directadmin', 'shared-hosting-cpanel': 'cpanel', 'php-hosting': 'php', 'wordpress-hosting': 'wordpress',
  'lxc-vps-hosting': 'vps', 'kvm-vps-hosting': 'kvm',
}

/** Pages with a document number in their address: never counted. */
const PRIVATE = ['/verify-invoice']

function plainPath(path: string) {
  const parts = path.split('/')
  if (LANGUAGES.includes(parts[1])) parts.splice(1, 1)
  return parts.join('/').replace(/\/+$/, '') || '/'
}

/** Key of a page of the website, or null for one that is not classified. */
export function websiteRoute(path: string): string | null {
  const page = plainPath(path)
  if (PRIVATE.includes(page)) return null
  const product = page.match(/^\/services\/([a-z0-9-]+)$/)?.[1]
  if (product) return `product.${PRODUCTS[product] ?? product.replace(/-hosting$/, '')}`
  return PAGES[page] ?? null
}

/** Key of a page of the blog: /blog in English, /<language>/blog in the others. */
export function blogRoute(path: string): string | null {
  const own = plainPath(path)
  if (!/^\/blog(\/|$)/.test(own)) return null
  const page = own.slice('/blog'.length) || '/'
  if (page === '/') return 'home'
  if (page === '/about') return 'about'
  const section = page.match(/^\/(news|guides|stories)$/)?.[1]
  if (section) return `section.${section}`
  return /^\/articles\/[^/]+$/.test(page) ? 'guide' : null
}

const WORD = /^(?=.{1,24}$)[a-z]+(-[a-z0-9]+)*$/

/** Key of a page of the documentation: its section and its name, which are file names of the docs repository. */
export function docsRoute(path: string): string | null {
  const page = plainPath(path.replace(/^\/docs(?=\/|$)/, '') || '/')
  if (page === '/') return 'home'
  const parts = page.slice(1).split('/')
  if (!WORD.test(parts[0])) return null
  const name = parts[parts.length - 1]
  const key = parts.length > 1 && WORD.test(name) ? `docs.${parts[0]}.${name}` : `docs.${parts[0]}`
  return key.length <= 60 && !/\d{4}/.test(key) ? key : `docs.${parts[0]}`
}

// --- Links ---

const DASH = 'dash.kmerhosting.com'
const DASH_VIEWS: readonly string[] = ['account', 'credit', 'referral', 'support', 'partner', 'affiliate']
const DASH_APPS: readonly string[] = ['domains', 'email-hosting', 'shared-hosting', 'reseller-hosting', 'login', 'signup', 'register', 'free-hosting']
const HOSTS: Record<string, string> = {
  'forum.kmerhosting.com': 'link.forum', 'status.kmerhosting.com': 'link.status', 'api.kmerhosting.com': 'link.api', 'mcp.kmerhosting.com': 'link.mcp',
  'github.com': 'social.github', 'www.youtube.com': 'social.youtube', 'kmerhostingworkspace.slack.com': 'social.slack',
  'www.linkedin.com': 'social.linkedin', 'x.com': 'social.x', 'wa.me': 'contact.whatsapp', 'api.whatsapp.com': 'contact.whatsapp',
}
const PLAN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export type LinkUse = { khTrack: string; khEvent?: string; khPlan?: string; khPeriod?: string }
/** What is read of a link: no text. */
export type PlainLink = { href: string; hreflang?: string; livechat?: boolean; download?: boolean }

/** What following a link means, from its address alone. Null when it is not in a table: nothing is then counted. */
export function linkUse(link: PlainLink, page: { origin: string; pathname: string }): LinkUse | null {
  if (link.livechat) return { khTrack: 'chat.open' }
  let url: URL
  try { url = new URL(link.href, `${page.origin}${page.pathname}`) } catch { return null }
  if (url.protocol === 'mailto:') return { khTrack: 'contact.email' }
  if (url.protocol === 'tel:') return { khTrack: 'contact.phone' }
  if (url.origin === page.origin || url.hostname === 'kmerhosting.com') {
    if (link.download || /\.(pdf|png|svg|zip|txt|md|xml|json)$/.test(url.pathname)) return { khTrack: 'download.file' }
    if (url.pathname === page.pathname && url.hash) return { khTrack: 'page.section' }
    if (/^\/docs(\/|$)/.test(url.pathname)) return { khTrack: 'link.docs' }
    if (!link.hreflang && /^\/blog(\/|$)/.test(plainPath(url.pathname))) return { khTrack: 'link.blog' }
    if (link.hreflang) return { khTrack: 'language.choose' }
    if (PRIVATE.includes(plainPath(url.pathname))) return { khTrack: 'link.verify-invoice' }
    const route = websiteRoute(url.pathname)
    return route ? { khTrack: `link.${route}` } : null
  }
  const plan = url.searchParams.get('plan') ?? ''
  const order = url.hostname === DASH || (url.hostname === 'lxc.kmerhosting.com' && /^\/deploy\/?$/.test(url.pathname))
  if (order && plan.length <= 40 && PLAN.test(plan)) {
    const period = url.searchParams.get('months') ?? url.searchParams.get('term') ?? ''
    return { khTrack: 'plan.order', khEvent: 'plan_select', khPlan: plan, ...(['1', '3', '6', '12'].includes(period) ? { khPeriod: period } : {}) }
  }
  if (url.hostname === DASH) {
    const app = url.pathname.split('/')[1]
    const view = url.searchParams.get('view') ?? ''
    if (DASH_APPS.includes(app)) return { khTrack: `dash.${app}` }
    if (DASH_VIEWS.includes(view)) return { khTrack: `dash.${view}` }
    return { khTrack: 'dash.open' }
  }
  if (url.hostname === 'lxc.kmerhosting.com') return { khTrack: 'portal.open' }
  const known = HOSTS[url.hostname]
  // Other addresses are references and tools named in our own pages: one name for all of them.
  return { khTrack: known ?? 'link.reference' }
}
