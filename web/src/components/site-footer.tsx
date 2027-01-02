// Site footer, as components/site-footer.tsx of the Next.js site. Static HTML: the mobile
// accordions open through behaviors/carbon.ts and the live chat link through behaviors/brevo.ts.
import { servicePath } from '@/lib/service-landing'
import { abuseCopy } from '@/lib/abuse-i18n'
import { benchmarksCopy } from '@/lib/benchmarks-i18n'
import { consentTexts } from '@/lib/consent-i18n'
import { migrateCopy } from '@/lib/migrate-i18n'
import { pageOverlay } from '@/lib/page-overlay'
import { Accordion, AccordionItem, Column, Grid, Link, Theme } from '@/carbon'
import { LogoGithub, LogoLinkedin, LogoSlack, LogoX, LogoYoutube } from '@/carbon/icons'
import type { KmerLocale } from '@/lib/locales'
import { For } from 'solid-js'
import { homeCatalogName } from '@/lib/home-catalog-names-i18n'
import { sitemapTitle } from '@/lib/sitemap-i18n'
import { fixedLabels } from '@/lib/fixed-labels'
import { services as serviceCatalog } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { siteShellCopy } from '@/lib/site-i18n'
import { NewsletterSignup, newsletterCopy } from '@/components/newsletter-signup'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import { docsHref } from '@/components/localized-href'
import { policySeo } from '@/components/legal-policy-page'
import { island } from '@/island'
import { requestLocale } from '@/request'

const NewsletterIsland = island('NewsletterSignup', NewsletterSignup)

type FooterLink = { label: string; href: string; statusIndicator?: boolean; liveChat?: boolean; manageCookies?: boolean }
type FooterGroupData = { title: string; links: FooterLink[] }
type FooterCopy = ReturnType<typeof siteShellCopy> & { services: string; support: string; contact: string }

function isExternalHref(href: string) {
  return /^https?:\/\//.test(href)
}

function localizedHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  if (href === '/docs' || href.startsWith('/docs/')) return docsHref(href, locale)
  if (locale === 'en') return href
  return `/${locale}${href === '/' ? '/' : href}`
}

function catalogLinkLabel(item: { slug: string; name: string; status?: 'available' | 'coming-soon' | 'out-of-stock' }, locale: KmerLocale) {
  const statusLabel = { available: null, 'coming-soon': fixedLabels(locale).comingSoon, 'out-of-stock': fixedLabels(locale).outOfStock }[getCatalogStatus(item) ?? 'available']
  return `${homeCatalogName(locale, item.slug, item.name)}${statusLabel ? ` (${statusLabel})` : ''}`
}

function footerGroups(copy: FooterCopy, locale: KmerLocale): FooterGroupData[] {
  const activeServiceLinks = serviceCatalog
    .filter((item) => getCatalogStatus(item) !== 'coming-soon')
    .filter((item) => !['domain-registration', 'reseller-hosting-directadmin'].includes(item.slug))
    .map((item) => ({ label: catalogLinkLabel(item, locale), href: localizedHref(servicePath(item.slug), locale) }))

  return [
    {
      title: copy.services,
      links: [
        { label: copy.vpsHostingLink, href: localizedHref('/vps-hosting', locale) },
        { label: copy.resellerHostingLink, href: localizedHref('/reseller-hosting', locale) },
        { label: copy.domainRegistrationLink, href: localizedHref('/domain-registration', locale) },
        ...activeServiceLinks,
      ],
    },
    {
      title: copy.resources,
      links: [
        { label: copy.pricing, href: localizedHref('/pricing', locale) },
        { label: locale === 'fr' ? 'Comparer les offres' : pageOverlay('footer', locale)?.compare ?? 'Compare hosting', href: localizedHref('/compare', locale) },
        { label: benchmarksCopy(locale).title, href: localizedHref('/benchmarks', locale) },
        { label: migrateCopy(locale).title, href: localizedHref('/migrate', locale) },
        { label: copy.forum, href: 'https://forum.kmerhosting.com' },
        { label: copy.blog, href: 'https://kmerhosting.com/blog' },
      ],
    },
    {
      title: copy.help,
      links: [
        { label: copy.faq, href: localizedHref('/faq', locale) },
        { label: copy.helpCenter, href: localizedHref('/help', locale) },
        { label: copy.documentation, href: localizedHref('/docs', locale) },
        { label: copy.support, href: localizedHref('/support', locale) },
        { label: copy.liveChat, href: localizedHref('/support', locale), liveChat: true },
      ],
    },
    {
      title: copy.company,
      links: [
        { label: copy.aboutUs, href: localizedHref('/about', locale) },
        { label: copy.partners, href: localizedHref('/partners', locale) },
        { label: copy.affiliateProgram, href: localizedHref('/affiliates', locale) },
        { label: copy.referralProgram, href: localizedHref('/referral', locale) },
        { label: copy.infrastructureProviders, href: localizedHref('/infrastructure', locale) },
        { label: copy.slaAvailability, href: localizedHref('/sla', locale) },
        { label: copy.systemStatus, href: 'https://status.kmerhosting.com', statusIndicator: true },
        { label: sitemapTitle(locale), href: localizedHref('/sitemap', locale) },
        { label: copy.changelog, href: localizedHref('/changelog', locale) },
        { label: copy.contact, href: 'mailto:hello@kmerhosting.com' },
        { label: copy.contactSales, href: 'mailto:sales@kmerhosting.com?subject=Sales%20inquiry' },
        { label: copy.careers, href: localizedHref('/careers', locale) },
        { label: locale === 'fr' ? 'Sécurité' : pageOverlay('footer', locale)?.security ?? 'Security', href: localizedHref('/security', locale) },
      ],
    },
    {
      title: copy.developers,
      links: [
        { label: copy.integrations, href: localizedHref('/integrations', locale) },
        { label: 'MCP', href: localizedHref('/docs/developer/mcp', locale) },
        { label: 'API', href: localizedHref('/docs/developer/rest-api', locale) },
        { label: 'SDK', href: localizedHref('/docs/developer/sdk', locale) },
        { label: 'CLI', href: localizedHref('/docs/developer/cli', locale) },
        { label: 'GitHub', href: 'https://github.com/KmerHosting' },
      ],
    },
    {
      title: copy.legal,
      links: [
        { label: copy.privacy, href: localizedHref('/privacy', locale) },
        { label: copy.terms, href: localizedHref('/terms', locale) },
        { label: policySeo('acceptableUse')(locale)?.title ?? 'Acceptable Use Policy', href: localizedHref('/acceptable-use', locale) },
        { label: copy.refund, href: localizedHref('/refund', locale) },
        { label: copy.cookie, href: localizedHref('/cookies', locale) },
        { label: consentTexts(locale).manageCookies, href: localizedHref('/cookies', locale), manageCookies: true },
        { label: copy.aiUsage, href: localizedHref('/ai-usage', locale) },
        { label: copy.trademarkGuidelines, href: localizedHref('/trademark-guidelines', locale) },
        { label: copy.thirdPartyNotices, href: localizedHref('/third-party-notices', locale) },
        { label: abuseCopy(locale).title, href: localizedHref('/abuse', locale) },
      ],
    },
  ]
}

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/KmerHosting', icon: LogoGithub },
  { label: 'YouTube', href: 'https://www.youtube.com/@kmerhosting', icon: LogoYoutube },
  { label: 'Slack', href: 'https://kmerhostingworkspace.slack.com', icon: LogoSlack },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/kmerhosting', icon: LogoLinkedin },
  { label: 'X', href: 'https://x.com/kmerhosting', icon: LogoX },
]

function FooterLinks(props: { title: string; links: FooterLink[]; copy: FooterCopy }) {
  return (
    <nav aria-label={`${props.title} links`}>
      <ul class="site-footer__group-list">
        <For each={props.links}>
          {(link) => (
            <li>
              {link.liveChat ? (
                <a class="cds--link" href={link.href} data-kh-livechat="">{link.label}</a>
              ) : link.manageCookies ? (
                <a class="cds--link" href={link.href} data-kh-consent-open="" data-kh-notrack="">{link.label}</a>
              ) : (
                <Link
                  href={link.href}
                  target={isExternalHref(link.href) ? '_blank' : undefined}
                  rel={isExternalHref(link.href) ? 'noreferrer' : undefined}
                  aria-label={link.statusIndicator ? `${link.label} — ${props.copy.liveStatusPage}` : undefined}
                >
                  <span class={link.statusIndicator ? 'site-footer__status-link' : undefined}>
                    {link.label}
                    {link.statusIndicator ? <span class="site-footer__status-dot" aria-hidden="true" /> : null}
                  </span>
                </Link>
              )}
            </li>
          )}
        </For>
      </ul>
    </nav>
  )
}

function FooterGroup(props: { group: FooterGroupData; copy: FooterCopy }) {
  return (
    <div class="site-footer__group">
      <div class="site-footer__group-desktop">
        <h2 class="site-footer__group-title">{props.group.title}</h2>
        <FooterLinks title={props.group.title} links={props.group.links} copy={props.copy} />
      </div>
      <Accordion class="site-footer__group-mobile" size="lg">
        <AccordionItem title={props.group.title}>
          <FooterLinks title={props.group.title} links={props.group.links} copy={props.copy} />
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export function SiteFooter() {
  const locale = requestLocale()
  const copy = siteShellCopy(locale) as FooterCopy
  const groups = footerGroups(copy, locale)
  const footerColumns = [
    [groups[0], groups[4]],
    [groups[5], groups[1]],
    [groups[3], groups[2]],
  ]

  return (
    <Theme theme="g100">
      <footer data-kh-zone="site.footer" class="site-footer" id="contact" aria-label={copy.footer}>
        <div class="site-footer__groups">
          <Grid>
            <Column sm={4} md={8} lg={4} class="site-footer__brand-column">
              <Link href={localizedHref('/', locale)} class="site-footer__brand-link" aria-label={`KmerHosting ${copy.home}`}>
                <img alt="" loading="lazy" width="36" height="36" decoding="async" class="site-footer__brand-image" src="/brand/logo-white-transparent.png" />
              </Link>
              <NewsletterIsland copy={newsletterCopy(publicPagesCopy(locale))} />
              <div class="site-footer__brand-meta">
                <div class="site-footer__socials" aria-label={copy.socialLinks}>
                  <For each={socialLinks}>
                    {(social) => {
                      const Icon = social.icon
                      return (
                        <a class="cds--link" rel="noreferrer" target="_blank" href={social.href} aria-label={`KmerHosting — ${social.label}`} title={`${copy.followKmerHosting} — ${social.label}`}>
                          <Icon size={20} aria-hidden="true" />
                        </a>
                      )
                    }}
                  </For>
                </div>
                <p class="site-footer__copyright">© {new Date().getFullYear()} KmerHosting. {copy.allRightsReserved}</p>
              </div>
            </Column>
            <Column sm={4} md={8} lg={12} class="site-footer__navigation-column">
              <div class="site-footer__group-columns">
                <For each={footerColumns}>
                  {(columnGroups) => (
                    <div class="site-footer__group-stack">
                      <For each={columnGroups}>{(group) => <FooterGroup group={group} copy={copy} />}</For>
                    </div>
                  )}
                </For>
              </div>
            </Column>
          </Grid>
        </div>
        <p class="site-footer__mark" aria-hidden="true">KmerHosting</p>
      </footer>
    </Theme>
  )
}
