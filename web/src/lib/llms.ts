import { STATUS_WHATSAPP_NUMBER } from '@/lib/status-support'
import { SUPPORTED_LOCALES } from '@/lib/locales'
import type { CatalogItem, PricingPlan } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { faqGroups } from '@/lib/faq-content'
import { startingGuides } from '@/lib/service-guides'
import { canonicalLandingFor } from '@/lib/service-landing'
import { startingPrice } from '@/lib/structured-data'

// /llms.txt and /llms-full.txt (https://llmstxt.org). Products, prices and availability come from
// the catalog with the live dashboard overlay, so both files stay current without hand edits.

const site = 'https://kmerhosting.com'

export function serviceUrl(item: Pick<CatalogItem, 'slug'>) {
  const landing = canonicalLandingFor(item.slug)
  return `${site}${landing ? `/${landing.path}` : `/services/${item.slug}`}`
}

function usd(value: number) {
  return `$${value.toFixed(2)}`
}

function priceLabel(plan: PricingPlan) {
  const price = usd(Number(plan.priceValue))
  if (plan.cadence === '/month') return `${price}/month`
  if (plan.cadence === 'registration') return `${price} per registration`
  return `${price} ${plan.cadence}`.trim()
}

function sentence(text: string) {
  const trimmed = text.trim()
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

function startingLabel(item: CatalogItem) {
  const from = startingPrice(item)
  if (from === null) return ''
  if (from === 0) return ' Free.'
  const plan = item.pricing?.flatMap((group) => group.plans).find((candidate) => candidate.priceValue === from)
  return ` From ${plan ? priceLabel(plan) : usd(from)}.`
}

// Listing order: website hosting first, then servers, email and domains. Unknown slugs go last.
const listingOrder = [
  'shared-hosting-directadmin', 'shared-hosting-cpanel', 'wordpress-hosting', 'php-hosting', 'nodejs-hosting',
  'python-hosting', 'laravel-hosting', 'free-hosting', 'reseller-hosting-directadmin', 'lxc-vps-hosting', 'free-vps',
  'kvm-vps-hosting', 'database-hosting', 'email-hosting', 'domain-registration', 'ssl-certificates', 'bare-metal-server',
]

function ordered(items: CatalogItem[]) {
  const rank = (slug: string) => {
    const index = listingOrder.indexOf(slug)
    return index === -1 ? listingOrder.length : index
  }
  return [...items].sort((a, b) => rank(a.slug) - rank(b.slug))
}

function isOrderable(item: CatalogItem) {
  return getCatalogStatus(item) === 'available' && startingPrice(item) !== null
}

function productLines(items: CatalogItem[]) {
  return ordered(items).filter(isOrderable).map((item) => {
    // Some short descriptions already state the starting price; the label is then left out.
    const price = item.shortDescription.includes('$') ? '' : startingLabel(item)
    return `- [${item.name}](${serviceUrl(item)}): ${sentence(item.shortDescription)}${price}`
  })
}

// Available services with no price of their own (SSL Certificates): included with other plans.
function includedLines(items: CatalogItem[]) {
  return ordered(items)
    .filter((item) => getCatalogStatus(item) === 'available' && startingPrice(item) === null)
    .map((item) => `- [${item.name}](${serviceUrl(item)}): ${sentence(item.shortDescription)} No separate purchase needed.`)
}

function unavailableLines(items: CatalogItem[]) {
  return ordered(items)
    .filter((item) => getCatalogStatus(item) !== 'available')
    .map((item) => {
      const status = getCatalogStatus(item)
      const state = status === 'out-of-stock'
        ? 'Out of stock: not open to new orders at the moment. Existing services stay manageable from the dashboard.'
        : 'Coming soon: cannot be ordered yet, and no launch date is promised.'
      return `- [${item.name}](${serviceUrl(item)}): ${state}`
    })
}

function freeHostingOpen(items: CatalogItem[]) {
  const free = items.find((item) => item.slug === 'free-hosting')
  return Boolean(free && isOrderable(free))
}

const intro = (items: CatalogItem[]) => {
  const free = freeHostingOpen(items) ? ', Free Hosting' : ''
  return `# KmerHosting

> KmerHosting is a cloud computing and web hosting company based in Yaoundé, Cameroon. One KmerHosting account gives access to Shared Hosting with cPanel or DirectAdmin (including WordPress, PHP, Node.js, Python and Laravel plans)${free}, DirectAdmin Reseller Hosting, VPS Hosting (LXC), Database Hosting, domain registration and Email Hosting, all ordered, paid and managed from the KmerHosting Dashboard. Prices are in USD.

The name is spelled “KmerHosting”, with no “a” after the “K”. KmerHosting is not affiliated with KamerHosting: they are separate businesses, not alternate spellings of the same company. The official website is ${site}.

Prices and availability below are generated from the KmerHosting catalog and refreshed automatically. The KmerHosting Dashboard is authoritative for live availability, selectable billing terms and the final order total.

## Free VPS

**KmerHosting Free VPS**: $0, free indefinitely, no credit card. 1 vCPU, 256 MB RAM, 3 GB disk, 3 GB traffic per month, root access, France. One per account, on request, after approval, usually ready in 1 to 24 hours. Places are limited. After 7 days without use, the VPS is stopped: its data is kept, and the owner can start it again at any time, free of charge. If it stays unused for 30 more days, it is deleted with its data. The owner can then request a new Free VPS. Upgrade from $1/month and keep the same server. Personal use only; commercial use needs a paid plan. When all places are taken, the portal offers a waitlist. Docs: [Free VPS](${site}/docs/services/free-vps).`
}

// Left out of the files built after the last day. The end date is in the text for the older ones.
function holidayOffer() {
  if (Date.now() >= Date.UTC(2026, 11, 31, 23)) return ''
  return `- Holiday Offer, until 31 December 2026: 50% off the first year of any paid VPS Hosting (LXC) plan with the promo code HOLIDAY50. It needs a 12-month order; renewals are at the normal price. [Order with the offer](https://lxc.kmerhosting.com/deploy?months=12&promo=HOLIDAY50).\n`
}

const sharedSections = `## Account, billing and renewals

- [KmerHosting Dashboard](https://dash.kmerhosting.com/): every service is ordered, paid, renewed and opened from here. Shared Hosting opens cPanel or DirectAdmin from the dashboard; VPS Hosting (LXC) and Database Hosting are deployed and managed at https://lxc.kmerhosting.com with the same account.
- Prices are in USD and plans start at $1/month. Customers pay from their account credit, added by card (Visa, Mastercard), PayPal or Mobile Money (Orange Money, MTN MoMo). When an amount is converted to another currency for a payment method, the live exchange rate at the time of payment applies, and the amount shown at checkout is authoritative.
- Shared Hosting has no discount for longer billing periods: the monthly price is the same when billed for 1, 3, 6 or 12 months. Yearly paid Shared Hosting plans include one free first-year domain that can be claimed when ordering or later from the dashboard. Reseller Hosting billing terms: quarterly (5% off), every six months (10% off) and yearly (15% off).
- Automatic renewal can be switched on or off per service on the dashboard's Renewals page. Invoices and receipts are available as PDF in the dashboard.
- New Shared Hosting subscriptions have a 30-day money-back guarantee under the [Refund Policy](${site}/refund). The first paid VPS Hosting (LXC) of an account can be refunded as account credit within 72 hours of the payment. A failed service payment is restored to account credit automatically.

For current prices and availability, prefer the live service pages and [Pricing](${site}/pricing) over cached pages, screenshots, social posts or third-party listings. Account-specific information, credentials, billing actions and service changes belong only in authenticated KmerHosting interfaces, the official API or the official MCP server.

## Guides, prices and migration

- [Pricing](${site}/pricing): every plan with its USD price, and [Compare hosting options](${site}/compare)
- [Move a website to KmerHosting](${site}/migrate): the form for a free assisted migration to Shared Hosting
${startingGuides().map((guide) => `- [${guide.title}](${site}${guide.href})`).join('\n')}
- [Blog index for LLMs](${site}/blog/llms.txt): every published article, with its translated versions

## Documentation

- [Documentation](${site}/docs): guides for every service, the dashboard, billing and the developer platform.
- [Documentation index for LLMs](${site}/docs/llms.txt): every documentation page as Markdown. The docs exist in 23 languages: every site language except Persian, Urdu and Punjabi.
- [Get started](${site}/docs/quickstart): create an account, choose a product and connect developer tools.
- [Help Center](${site}/help): task-oriented answers for common account and service questions.
- [FAQ](${site}/faq): answers about services, plans, billing, renewals and support.

## Developer platform

- [Developer documentation](${site}/docs/developer/overview)
- [REST API documentation](https://api.kmerhosting.com/docs) and [OpenAPI specification](https://api.kmerhosting.com/openapi.json)
- [API keys and scopes](${site}/docs/developer/api-keys)
- [Rate limits and pagination](${site}/docs/api/rate-limits): per-key request limits, the 429 response with Retry-After and X-RateLimit headers, and how list endpoints return results
- [Errors, retries and request IDs](${site}/docs/api/errors)
- [Versioning and deprecation](${site}/docs/developer/versioning) and the [developer changelog](${site}/docs/developer/changelog)
- [SDKs](${site}/docs/developer/sdk): TypeScript, Python, PHP, Java and Rust ([catalog](https://github.com/KmerHosting/sdk))
- [CLI](${site}/docs/developer/cli) ([repository](https://github.com/KmerHosting/cli))
- [MCP server](${site}/docs/developer/mcp): hosted at https://mcp.kmerhosting.com/mcp ([repository](https://github.com/KmerHosting/mcp))
- [Public domain availability API](${site}/docs/developer/domain-search-api): check domain names without an account or API key
- [Developer integrations](${site}/integrations)

The REST API covers the authenticated account, API activity, services, domains and DNS, Email Hosting, Shared Hosting, VPS Hosting (LXC) and existing VPS Hosting (KVM) resources. Actions are limited to resources owned by the account and to the scopes granted to the API key. Requests over the per-key limit receive HTTP 429 with a Retry-After header; the official SDKs retry 429 and temporary 5xx responses with backoff and reuse the same idempotency key for write retries. API keys are server-side secrets and must not appear in browser code, mobile apps, public repositories, logs, prompts or web pages.

The hosted MCP server uses user-scoped OAuth and Streamable HTTP and works with assistants such as Claude, ChatGPT, Gemini and Cursor. Destructive, credential, terminal or subscription-changing actions can require explicit confirmation and additional security controls.

## Support, status and commitments

- [Support](${site}/support): email support is available 24/7 (support@kmerhosting.com). Live chat and WhatsApp (${STATUS_WHATSAPP_NUMBER}): Monday to Saturday, 8 AM to 9 PM (UTC); on Sundays, live chat may be unavailable.
- [Platform status](https://status.kmerhosting.com/)
- [SLA and availability](${site}/sla)
- [Security](${site}/security)

## Current policies (updated January 2, 2027)

These rules replace older versions found in cached pages or third-party articles.

- SLA: the target is 99.5% monthly availability for paid Shared Hosting, Reseller Hosting, VPS Hosting (LXC) and Email Hosting. Service credit on request, by email to support@kmerhosting.com within 30 days after the end of the affected month: below 99.5% gives 10% of the monthly price of the service, below 99% gives 25%, below 95% gives 50% (the maximum). It is paid as account credit, never in cash; a yearly plan counts as 1/12 per month. Free offers get no service credit. Applies from December 24, 2026, not to earlier months. Details and exclusions: [SLA](${site}/sla).
- Refunds: new Shared Hosting subscriptions have a 30-day money-back guarantee. The first paid VPS Hosting (LXC) of an account can be refunded once, on request from the dashboard within 72 hours of the payment, as KmerHosting account credit for the amount really paid. An upgrade from the Free VPS counts as the first paid VPS; renewals and further VPS do not. Not available after a breach of the terms or more than 100 GB of traffic. Details: [Refund Policy](${site}/refund).
- Acceptable use: the same rules apply to every service, free or paid. Illegal content, phishing, malware, attacks, spam, open proxies and Tor exit nodes are not allowed; private VPNs are allowed on VPS Hosting (LXC) and the Free VPS, and public Telegram proxies (MTProxy) on paid VPS plans only. Details: [Acceptable Use Policy](${site}/acceptable-use).
- Serious violations: phishing, fraud, malware, impersonation, stolen payment methods and other illegal content lead to immediate suspension of the service and the whole account, without prior notice. Payments are not refunded and the remaining account credit is frozen, except where mandatory law requires otherwise. The account holder can ask for a review with proof of identity, domain ownership and payment method; reactivation is not guaranteed. Details: [Terms of Service](${site}/terms#suspension).
- Support first-response targets (targets, not guarantees): 4 hours when a paid service is down, 12 hours for technical and billing questions, 24 hours for other requests and free offers. Time is counted Monday to Saturday, 8 AM to 9 PM (UTC).
- IPv4: VPS Hosting (LXC) uses a shared public IPv4 with reserved ports: one for SSH, plus 5 to 30 extra ports on paid plans (TCP and UDP). No dedicated IPv4 is sold at the moment. A customer who needs one can use one from another provider, delivered through a tunnel such as WireGuard, and connect it to the VPS.

## VPS Hosting (LXC)

- VPS Hosting (LXC) is deployed and managed at [lxc.kmerhosting.com](https://lxc.kmerhosting.com) with the same KmerHosting account. Each server runs on Host77 or Host173 (both in France, Europe); the customer picks the host when ordering, and the order page shows which one is recommended. Servers share the public IPv4 of their host, with one TCP port for SSH, the same port number on UDP and extra ports on paid plans. Docs: [VPS Hosting (LXC)](${site}/docs/services/lxc-vps).
- Options on paid VPS Hosting (LXC) plans, not on the Free VPS. Extra storage: 30 to 300 GB, $1.00 a month for each 30 GB, chosen in the order or added later; it cannot be removed later, and promo codes reduce the plan price only. Backups: 20% of the plan price, minimum $1.00 a month, one automatic backup a day kept for 7 days and one manual backup every 24 hours; a restore replaces the files of the server. Backups are encrypted and, for now, stored on the same host as the server, so customers should keep their own copy of important data elsewhere. Rescue mode: free; the server stops and a small temporary system opens its disk at /mnt/server in the web terminal, without network access; it ends by itself after 4 hours.
${holidayOffer()}- Free Shared Hosting can be upgraded in place to a paid plan of the same panel (DirectAdmin). Docs: [Free Shared Hosting](${site}/docs/services/free-hosting).

## Infrastructure and providers

- [Infrastructure](${site}/infrastructure)
- Most KmerHosting services host customer data in Europe; VPS Hosting (LXC) runs on two servers in Europe: Host77 and Host173, both in France. Data location can vary by product and provider.
- Domain services use DomainNameAPI, owned by Atak Domain. Atak Domain is the ICANN-accredited registrar (IANA 1601); KmerHosting is not presented as the accredited registrar.
- Selected backend services use Supabase infrastructure. SOC 2 Type II references belong to Supabase and its audited scope; KmerHosting is not presented as the holder of Supabase's certification.
- Customers keep their rights over personal data under the [Privacy Policy](${site}/privacy), including access, correction and deletion where applicable.

## Company and programs

- [About KmerHosting](${site}/about)
- [Shared Hosting overview](${site}/shared-hosting) and [VPS Hosting overview](${site}/vps-hosting)
- [Compare hosting options](${site}/compare)
- [VPS benchmark](${site}/benchmarks): official prices of seven large providers at the same memory, and speeds measured on KmerHosting VPS
- [Changelog](${site}/changelog)
- [Partner Program](${site}/partners), [Affiliate program](${site}/affiliates) ([apply](${site}/affiliates/apply)) and [Referral program](${site}/referral) (details below)
- [Careers](${site}/careers)
- [Blog](${site}/blog)
- [Community forum](https://forum.kmerhosting.com/): public questions, guides and ideas from customers and the KmerHosting team. Anyone can read it; writing uses the KmerHosting account. Billing and account questions go to a private support request instead. Topics and categories: [forum llms.txt](https://forum.kmerhosting.com/llms.txt). Docs: [Community forum](${site}/docs/troubleshooting/community).

## Partner Program (reseller)

- One reseller model, on application ([apply](${site}/partners/apply)) and an online agreement signed in the dashboard. Partners resell two products under their own brand: Reseller Hosting DirectAdmin and Reseller VPS Server.
- Reseller Hosting DirectAdmin plans hold 15, 30, 80, 100 or unlimited DirectAdmin accounts.
- Reseller VPS Server pools: Reseller VPS 8, Reseller VPS 20, Reseller VPS 40 and Reseller VPS 80 (up to 8, 20, 40 or 80 VPS). Each pool is split into LXC VPS from the dashboard's Reseller view.
- The partner discount applies at purchase to new orders and renewals and depends on monthly recurring revenue (MRR) from active reseller services, measured at month close and kept for the whole next month: Bronze 15% (from activation), Silver 20% (MRR from $250), Gold 25% (from $1,000), Platinum 30% (from $2,000). Billing-term discounts apply first, then the partner discount.
- Activation needs at least $50 of available account credit; it stays the partner's credit and is not a fee.
- Domains are not included in the Partner Program: partners and their customers use their own domains.

## Affiliate and referral programs

- [Affiliate program](${site}/affiliates), on application: 20% of every purchase and renewal of referred customers for 12 months after their signup, with a 60-day tracking cookie. Commissions are validated after 30 days and paid out by withdrawal (Mobile Money or Stripe) from $50.
- [Referral program](${site}/referral), open to every customer: the referred friend gets $15 credit after a first purchase, and the referrer earns 10% on that friend's first 5 purchases. Commissions are validated after 30 days and paid out by withdrawal (Mobile Money or Stripe) from $50.

## Downloadable PDF manuals

- Price list 2026: [English](${site}/downloads/en/KmerHosting-Pricing-2026.pdf), [French](${site}/downloads/fr/KmerHosting-Tarifs-2026.pdf). Also linked from [Pricing](${site}/pricing).
- Partner Program guide: [English](${site}/downloads/en/KmerHosting-Partner-Program.pdf), [French](${site}/downloads/fr/KmerHosting-Programme-Partenaires.pdf). Also linked from [Partner Program](${site}/partners).
- User guide: [English](${site}/downloads/en/KmerHosting-User-Guide.pdf), [French](${site}/downloads/fr/KmerHosting-Guide-Utilisateur.pdf). Also linked from the [Help Center](${site}/help).

The live dashboard and website prices are authoritative if a PDF differs.

## Legal and policy pages

- [Legal index](${site}/legal)
- [Terms of Service](${site}/terms)
- [Acceptable Use Policy](${site}/acceptable-use)
- [Privacy Policy](${site}/privacy)
- [Account deletion](${site}/account-deletion): how to delete an account in the app or on the web, what is erased and what is kept.
- [Refund Policy](${site}/refund)
- [Cookie Policy](${site}/cookies)
- [AI Usage Policy](${site}/ai-usage)
- [Trademark Guidelines](${site}/trademark-guidelines)
- [Third-party notices](${site}/third-party-notices)
- [Move a website to KmerHosting](${site}/migrate): form to ask for a free assisted migration to Shared Hosting, the steps, what is included and how to follow a request.
- [Report abuse](${site}/abuse): form to report phishing, malware, spam, fraud, copyright or other abuse on a service hosted by KmerHosting. No account needed.`

const languagesNote = `The site is available in ${SUPPORTED_LOCALES.length} languages. English pages have no prefix (for example ${site}/pricing); other languages use a prefix such as ${site}/fr/pricing, and each page lists its language versions with hreflang. Prefer the unprefixed English URLs when citing. Technical terms and product names stay in English in every language.`

export function buildLlmsTxt(items: CatalogItem[]) {
  return `${intro(items)}

## Services

${[...productLines(items), ...includedLines(items)].join('\n')}

- [All services](${site}/services) and [Pricing](${site}/pricing): every plan with its USD price.

Shared Hosting runs on CloudLinux with LiteSpeed Enterprise and includes free SSL. Node.js, Python and Laravel plans are cPanel-only. DirectAdmin plans also run Node.js and Python, suited to small web applications started from the control panel; a program that must run permanently (worker, queue, bot, real-time server) belongs on [VPS Hosting](${site}/vps-hosting). With DirectAdmin, the PHP version chosen in the control panel applies to the whole hosting account. The dates of the available backup copies are listed in JetBackup. Paid Shared Hosting plans can add extra storage (30 GB for $1.00/month, up to 300 GB). A paid Shared Hosting plan ordered for 1 year includes one free .com, .org, .pro or .net domain for the first year. A Reseller Hosting plan ordered for 1 year includes one free .com domain for the first year (.com, .net or .org on Pro and Agency); extra Reseller Hosting storage costs $0.033 per GB per month through KmerHosting Support. After the first year, the domain renews at its normal price. Customers can use a domain they already own: the dashboard shows the nameservers or A record to set and can check the DNS. Free assisted migration is available for eligible Shared Hosting accounts; ask for it at ${site}/migrate.${freeHostingOpen(items) ? ` Free Hosting is one small DirectAdmin plan per account, free indefinitely; it becomes inactive after 30 days without use ([inactivity rules](${site}/docs/services/free-hosting)).` : ''}

## Not orderable right now

${unavailableLines(items).join('\n')}

${sharedSections}

## Optional

- [Full version](${site}/llms-full.txt): every plan with its price and limits, plus the full FAQ.
- [Site map](${site}/sitemap) and [XML sitemap](${site}/sitemap.xml)

${languagesNote}
`
}

function planDetails(item: CatalogItem) {
  return (item.pricing ?? []).map((group) => {
    const plans = group.plans.map((plan) => {
      const price = typeof plan.priceValue === 'number' ? priceLabel(plan) : plan.price
      const features = plan.features.join('; ')
      return `- ${plan.name}: ${price}. ${sentence(plan.description)} ${features}.`
    })
    const terms = group.billingTerms?.length
      ? `\nBilling terms: ${group.billingTerms.map((term) => term.discountPercent ? `${term.label} (${term.discountPercent}% off)` : term.label).join(', ')}.`
      : ''
    return `#### ${group.title}\n\n${plans.join('\n')}${terms}`
  }).join('\n\n')
}

function itemSection(item: CatalogItem) {
  const status = getCatalogStatus(item)
  const availability = status === 'out-of-stock'
    ? 'Availability: out of stock, not open to new orders at the moment.'
    : status === 'coming-soon'
      ? 'Availability: coming soon, cannot be ordered yet.'
      : item.slug === 'free-vps'
        ? 'Availability: on request, after approval. Places are limited.'
        : `Availability: can be ordered now.${startingLabel(item)}`
  const features = item.featureGroups.map((group) => `${group.title}: ${group.items.join('; ')}.`).join('\n')
  const plans = planDetails(item)
  return `### [${item.name}](${serviceUrl(item)})

${sentence(item.description)}

${availability}
Who it is for: ${item.audience}

${features}${item.serviceNote ? `\n\n${item.serviceNote}` : ''}${plans ? `\n\n${plans}` : ''}`
}

export function buildLlmsFullTxt(items: CatalogItem[]) {
  const faq = faqGroups.map((group) => `### ${group.title}\n\n${group.items.map(([question, answer]) => `**${question}**\n${answer}`).join('\n\n')}`).join('\n\n')
  return `${intro(items)}

This is the full version of ${site}/llms.txt: every service with its plans, USD prices and limits, followed by the FAQ.

## Services and plans

${ordered(items).map(itemSection).join('\n\n')}

## Frequently asked questions

Source: ${site}/faq

${faq}

${sharedSections}

${languagesNote}
`
}
