// Carbon source guardrails, ported from the Next.js scripts/audit-carbon.mjs. The rules are the
// same; they read the Solid tree (src/carbon holds the Carbon components, src/styles the Sass that
// was under app/, src/behaviors the code that lived in React client components).
import { readdir, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? walk(path) : Promise.resolve([path])
  }))
  return nested.flat()
}

const sourceFiles = (await walk('src')).filter((path) => ['.ts', '.tsx', '.scss', '.css'].includes(extname(path)))
const entries = await Promise.all(sourceFiles.map(async (path) => [path, await readFile(path, 'utf8')] as const))
const sources: Record<string, string> = Object.fromEntries(entries)
const read = (path: string) => sources[path] ?? ''
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const violations: string[] = []

function requireText(source: string, expected: string, message?: string) {
  if (!source.includes(expected)) violations.push(message ?? `Missing Carbon requirement: ${expected}`)
}

const documentShell = read('src/document.tsx')
const globals = read('src/styles/globals.scss')
const alignment = read('src/styles/carbon-alignment.scss')
const footerAlignment = read('src/styles/footer-alignment.scss')
const headerResponsive = read('src/styles/header-responsive.scss')
const header = read('src/components/site-header.tsx')
const accountState = read('src/components/site-account-state.tsx')
const footer = read('src/components/site-footer.tsx')
const theme = read('src/behaviors/theme.ts')
const landing = read('src/components/sections/cloud-landing.tsx')
const datacenterLocations = read('src/components/datacenter-locations.tsx')
const homepage = [landing, read('src/components/sections/pricing-catalog.tsx'), read('src/components/pricing-catalog.tsx'), read('src/components/sections/home-faq-section.tsx'), read('src/components/sections/home-cta-section.tsx')].join('\n')
const detail = read('src/components/catalog-detail-page.tsx')
const catalogPricing = read('src/components/catalog-pricing-sections.tsx')
const catalogDetail = `${detail}\n${catalogPricing}`
const pricingPage = read('src/pages/pricing.tsx')
const integrationsPage = read('src/pages/integrations.tsx')
const integrationsClient = read('src/components/integrations-client.tsx')
const allSource = entries.map(([, source]) => source).join('\n')

const informationalHeroSources = [
  'src/pages/support.tsx',
  'src/pages/help.tsx',
  'src/pages/about.tsx',
  'src/pages/changelog.tsx',
  'src/pages/infrastructure.tsx',
  'src/pages/legal.tsx',
  'src/pages/sla.tsx',
  'src/components/legal-policy-page.tsx',
].map(read)
if (informationalHeroSources.some((source) => /<Tag(?:\s|>)/.test(source))) {
  violations.push('Decorative hero badges are not allowed on informational pages.')
}
if (allSource.includes('/#services') || allSource.includes('#brevoConversationsExpanded')) {
  violations.push('Dead internal anchors are not allowed: use /services and the Brevo chat action.')
}

if (!pkg.dependencies?.['@carbon/styles']) violations.push('Missing @carbon/styles production dependency.')
if (!pkg.dependencies?.['@carbon/icons'] && !pkg.devDependencies?.['@carbon/icons']) violations.push('Missing @carbon/icons dependency.')
if (pkg.name !== 'kmerhosting-website') violations.push('Package must identify the KmerHosting website.')
if (!/^[0-9]+\.[0-9]+\.[0-9]+(?:[.-][0-9A-Za-z.-]+)?$/.test(pkg.version ?? '')) violations.push('Package version must be valid SemVer.')
if (!pkg.scripts?.check || !pkg.scripts?.typecheck) violations.push('Package scripts must expose the production Carbon check and TypeScript check.')

for (const dependency of ['tailwindcss', 'bootstrap', '@mui/material', 'antd', '@chakra-ui/react', '@radix-ui/react-dialog', 'lucide-react', '@suid/material', 'solid-bootstrap']) {
  if (pkg.dependencies?.[dependency] || pkg.devDependencies?.[dependency]) {
    violations.push(`Parallel UI dependency is not allowed: ${dependency}`)
  }
}

// Native controls only inside the Carbon component layer. The site header prints Carbon's UI
// shell markup (Header, HeaderMenuButton, SideNav) itself, so it is the one exception.
const nativeControlExceptions = new Set(['src/components/site-header.tsx'])
for (const [path, source] of entries.filter(([path]) => ['.ts', '.tsx'].includes(extname(path)))) {
  if (!path.startsWith('src/carbon/') && !nativeControlExceptions.has(path)) {
    for (const control of ['<button', '<input', '<select', '<textarea', '<table', '<dialog']) {
      if (source.includes(control)) violations.push(`${path}: use the Carbon equivalent instead of ${control}`)
    }
  }
  if (/check for updates|update website|update application/i.test(source)) {
    violations.push(`${path}: releases must not create an in-app updater.`)
  }
}

for (const required of ["'white' | 'g100'", 'prefers-color-scheme', 'localStorage']) {
  requireText(theme, required, `Theme behaviour is missing: ${required}`)
}
requireText(documentShell, 'data-carbon-theme="g100"', 'Document must provide the Carbon theme fallback (dark by default).')
requireText(documentShell, 'carbon-motion-page', 'Route content must use the Carbon motion boundary.')
// Nothing optional loads with the page: statistics are our own and wait for a choice
// (lib/consent.ts), the chat is loaded by behaviors/brevo.ts after one.
for (const host of ['googletagmanager.com', 'google-analytics.com', 'cookiebot.com', 'cloudflareinsights.com', 'fonts.googleapis.com']) {
  if (allSource.includes(host)) violations.push(`${host} must not be loaded by the website.`)
}
if (documentShell.includes('brevo.com')) violations.push('The chat must not be loaded with the page.')

// Canonical Carbon responsive UI shell (same markup as HeaderContainer, HeaderMenuButton,
// HeaderNavigation, HeaderSideNavItems, a non-persistent SideNav, SkipToContent and OverflowMenu).
for (const required of [
  'cds--skip-to-content',
  'cds--header__menu-toggle',
  'cds--header__nav',
  'cds--side-nav__header-navigation',
  'cds--side-nav--ux',
  'cds--side-nav__items',
  'cds--overflow-menu',
  'cds--overflow-menu-options',
  '<SiteAccountState',
  '<Light size={20} />',
  '<Asleep size={20} />',
  '/brand/logo-blue-transparent.png',
]) {
  requireText(header, required, `Website marketing shell is missing: ${required}`)
}
if (header.includes('cds--header-panel')) violations.push('Responsive navigation must use Carbon non-persistent SideNav, not HeaderPanel.')
if (header.includes('/brand/logo-mark.png')) violations.push('Header must use the approved KmerHosting brand assets.')
if (header.includes('<Theme')) violations.push('Header must inherit the global theme instead of forcing a fixed local Carbon theme.')

for (const required of [
  "const authStateMessageType = 'kmerhosting:auth-state'",
  'origin !== dashOrigin',
  'payload.type !== authStateMessageType',
  '`${dashUrl}/login`',
  'dashLabel',
]) {
  requireText(accountState, required, `Navbar account state is missing: ${required}`)
}
if (accountState.includes('access_token') || accountState.includes('session.token')) {
  violations.push('Website account state must never receive dash credentials.')
}
requireText(headerResponsive, '.site-header__account-state', 'Navbar account state styles are missing.')
requireText(headerResponsive, '.site-header__profile-link', 'Navbar profile affordance styles are missing.')
requireText(alignment, '.catalog-detail__breadcrumb .cds--breadcrumb', 'Mobile catalog breadcrumbs must stay on a readable horizontal row.')

for (const required of ['<Theme theme="g100"', '<Accordion', '<Grid', '<Column']) {
  requireText(footer, required, `Footer is missing Carbon pattern: ${required}`)
}

for (const required of ['<Grid', '<Column', '<Layer>', '<ContentSwitcher', '<Accordion']) {
  requireText(homepage, required, `Homepage is missing Carbon pattern: ${required}`)
}
requireText(pricingPage, '<PricingCatalogSection locale={locale} />', 'Dedicated pricing page must render the shared pricing catalog.')
requireText(integrationsPage, '<IntegrationsClient copy={integrationsCopy(locale)} locale={locale} />', 'Integrations page must render the integrations component.')
for (const toolName of ["name: 'MCP'", "name: 'SDK'", "name: 'REST API'", "name: 'CLI'"]) {
  requireText(integrationsClient, toolName, 'Developer integrations page must expose MCP, SDK, REST API and CLI.')
}
requireText(integrationsClient, 'https://github.com/KmerHosting/mcp', 'Developer integrations page must link official GitHub repositories.')
requireText(integrationsClient, '/docs/developer/mcp', 'Developer integrations page must link official documentation.')
requireText(integrationsClient, 'docsHref(integration.docs, props.locale)', 'Developer integrations page must link the documentation in the language of the page.')
requireText(integrationsClient, "['/developer-tools/cursor.svg', 'Cursor', true]", 'MCP integration card must show Cursor.')
requireText(integrationsClient, "['/developer-tools/mcp.svg', 'Others', true]", 'MCP integration card must finish with an Others MCP option.')
requireText(landing, '<HeroDomainSearch locale={locale} />', 'Homepage hero must be the domain search bar.')
requireText(landing, 'class="service-grid"', 'Homepage services must render as the responsive service grid.')
requireText(landing, "localizedHref('/services', locale)", 'Homepage services CTA must use the dedicated services route.')
requireText(landing, 'class="service-card-link"', 'Service cards must use Carbon Link + Tile without ClickableTile arrow affordances.')
if (landing.includes('ArrowRight') || landing.includes('service-tile__arrow') || landing.includes('<ClickableTile')) {
  violations.push('Service cards must not render arrow affordances.')
}
requireText(landing, "src: '/service-logos/laravel.svg'", 'Technology-specific service cards must expose their brand logo assets.')
requireText(landing, '<HeroServices locale={locale}', 'Homepage must show the main services and their entry prices under the hero.')
requireText(read('src/behaviors/scroll-effects.ts'), 'prefers-reduced-motion: reduce', 'Scroll reveal must respect reduced-motion preferences.')
requireText(datacenterLocations, 'class="datacenter-locations__regions"', 'Datacenter section must list every region at once.')

for (const required of [
  '<Breadcrumb',
  '<BreadcrumbItem',
  '<Tag',
  'class="catalog-checklist',
  'isCatalogUnavailable(item.status)',
  '<BrevoChatButton label={props.copy.talkSupport} kind="tertiary" />',
  'openServicePortal',
]) {
  requireText(catalogDetail, required, `Catalog detail pages are missing Carbon/service pattern: ${required}`)
}
requireText(catalogPricing, "import { BrevoChatButton } from '@/components/brevo-chat'", 'Catalog support action must use the localized Brevo chat control.')
if (catalogPricing.includes('Talk to support') || catalogPricing.includes('#brevoConversationsExpanded')) {
  violations.push('Catalog support action must not hard-code English text or use a dead chat anchor.')
}

for (const required of [
  "@use '@carbon/styles'",
  "@use '@carbon/styles/scss/spacing'",
  "@use '@carbon/styles/scss/type'",
  "@use '@carbon/styles/scss/breakpoint'",
  "type.type-style('fluid-display-02', true)",
  "type.type-style('fluid-heading-05', true)",
  'var(--cds-background)',
  'var(--cds-text-primary)',
  'var(--cds-layer-01)',
  'var(--cds-border-subtle-01)',
]) {
  requireText(globals, required, `Global Carbon layout styles are missing: ${required}`)
}

for (const required of [
  'theme.theme(themes.$white)',
  'theme.theme(themes.$g10)',
  'theme.theme(themes.$g90)',
  'theme.theme(themes.$g100)',
  'motion.$duration-moderate-02',
  'motion.motion(entrance, expressive)',
  'motion.motion(standard, productive)',
  'prefers-reduced-motion: reduce',
  'breakpoint.breakpoint-down(md)',
]) {
  requireText(alignment, required, `Carbon theme/motion foundation is missing: ${required}`)
}

for (const [path, source] of Object.entries({
  'src/styles/globals.scss': globals,
  'src/styles/carbon-alignment.scss': alignment,
  'src/styles/footer-alignment.scss': footerAlignment,
})) {
  if (/#[0-9a-f]{3,8}\b/i.test(source)) violations.push(`${path}: raw hexadecimal color found; use Carbon semantic tokens.`)
  if (/--cds-[\w-]+\s*:/.test(source)) violations.push(`${path}: do not redefine Carbon semantic tokens in application Sass.`)
  if (/cubic-bezier\s*\(/.test(source)) violations.push(`${path}: use Carbon motion easings instead of custom cubic-bezier curves.`)
}

for (const match of globals.matchAll(/@media\s*\(([^)]+)\)/g)) {
  violations.push(`src/styles/globals.scss: use Carbon breakpoint mixins instead of handwritten media query: ${match[1]}`)
}
for (const [path, source] of Object.entries({
  'src/styles/carbon-alignment.scss': alignment,
  'src/styles/footer-alignment.scss': footerAlignment,
})) {
  for (const match of source.matchAll(/@media\s*\(([^)]+)\)/g)) {
    if (!match[1].includes('prefers-reduced-motion')) {
      violations.push(`${path}: only the accessibility motion media query is allowed: ${match[1]}`)
    }
  }
}
if (/\.cds--loading-overlay|--cds-overlay\s*:/.test(`${globals}\n${alignment}`)) {
  violations.push('Do not override Carbon loading overlay opacity or overlay tokens.')
}

if (violations.length) {
  console.error(`Carbon conformance audit failed:\n${violations.map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}

console.log(`Carbon source guardrails passed across ${sourceFiles.length} website source files.`)
