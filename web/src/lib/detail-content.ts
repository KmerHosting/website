// Short texts of the service pages: the lead, the four facts under the title, the three reasons and
// the columns of the plan table. Everything else on these pages comes from lib/catalog.ts.
// Written in English here; lib/i18n/detail.json maps each text to its translation.
import type { KmerLocale } from '@/lib/locales'
import type { ScreenName } from '@/components/screen-shot'
import translations from '@/lib/i18n/detail.json'

/** A text, or a range: `null` stands for "unlimited". */
export type DetailValue = string | readonly [from: string, to: string | null]
export type DetailIcon = 'cost' | 'data' | 'dedicated' | 'domain' | 'isolated' | 'mail' | 'move' | 'overview' | 'renew' | 'root' | 'secure' | 'upgrade' | 'webmail'
/** `mark`: one icon, or the logos named after files of public/. */
export type DetailReason = { title: string; text: string; mark: DetailIcon | readonly string[] }
/** `match` reads the value of a plan from its English feature; that feature then leaves the list. */
export type DetailColumn = { label: string; match: RegExp }
export type DetailContent = {
  lead: string
  /** Real screen shown beside the title (components/screen-shot.tsx). */
  shot?: ScreenName
  facts?: ReadonlyArray<readonly [value: DetailValue, label: string]>
  reasons: readonly DetailReason[]
  columns?: readonly DetailColumn[]
  /** Points of the card on /vps-hosting and /shared-hosting. */
  points?: ReadonlyArray<readonly DetailValue[]>
}

const column = (label: string, match: RegExp): DetailColumn => ({ label, match })
const nvme = column('NVMe storage', /^(\d+ GB) NVMe SSD storage/)
const websites = column('Websites', /^(\d+) websites/)
const emailAccounts = column('Email accounts', /^(\d+) email accounts/)
const databases = column('Databases', /^(\d+) databases/)
const bandwidth = column('Monthly bandwidth', /^~?(.*) monthly bandwidth/i)
const apps = (match: RegExp) => [nvme, column('Apps', match), emailAccounts, databases, bandwidth]
const shared = [nvme, websites, emailAccounts, databases, bandwidth]

const logo = {
  da: '/platform-logos/directadmin.svg', cpanel: '/platform-logos/cpanel.svg',
  php: '/service-logos/php.svg', node: '/service-logos/nodejs.svg', python: '/service-logos/python.svg',
  wordpress: '/service-logos/wordpress.svg', laravel: '/service-logos/laravel.svg',
  ubuntu: '/os-logos/ubuntu.svg', debian: '/os-logos/debian.svg', alma: '/os-logos/almalinux.svg', rocky: '/os-logos/rockylinux.svg', suse: '/os-logos/opensuse.svg',
}
const systems = [logo.ubuntu, logo.debian, logo.alma, logo.rocky]

const freeDomain: DetailReason = { title: 'Free domain, first year', text: 'One .com, .org, .pro or .net domain on annual paid plans.', mark: 'domain' }
const bothPanels: DetailReason = { title: 'Your choice of panel', text: 'The same kind of plan on DirectAdmin or cPanel.', mark: [logo.da, logo.cpanel] }
const protectedPlans: DetailReason = { title: 'Protected and backed up', text: 'Imunify360 security, CloudLinux isolation and JetBackup 5.', mark: 'secure' }
const cpanelTools: DetailReason = { title: 'Development tools', text: 'Jailed SSH, Web Terminal and Git, available in cPanel.', mark: 'root' }
const upgrade: DetailReason = { title: 'Upgrade at any time', text: 'Move to a paid plan from the dashboard when you need more resources.', mark: 'upgrade' }
const freeForever: DetailReason = { title: 'Free indefinitely', text: 'No payment, credit card or account credit required.', mark: 'cost' }

export const detailContent: Record<string, DetailContent> = {
  'reseller-hosting-directadmin': {
    lead: 'Sell web hosting under your own name, with a white-label DirectAdmin reseller account.',
    shot: 'reseller',
    facts: [[['15', null], 'customer accounts'], [['10', '250 GB'], 'NVMe storage'], [['100 GB', null], 'monthly bandwidth'], ['15% off', 'with annual billing']],
    reasons: [
      { title: 'White-label service', text: 'DirectAdmin under your own brand, with private nameservers from the Pro plan.', mark: 'domain' },
      { title: 'Capacity for your customers', text: 'From 15 to unlimited accounts, depending on the plan.', mark: 'data' },
      { title: 'Developer tools', text: 'Node.js and Python Selectors, jailed SSH and the DirectAdmin REST API.', mark: [logo.node, logo.python, logo.php] },
    ],
    columns: [
      column('NVMe storage', /^(\d+ GB) NVMe/), column('Accounts', /^(\w+) DirectAdmin accounts/), bandwidth, column('Backups', /^(\w+) JetBackup/),
      column('Nameservers', /^(\w+) nameservers/), column('Free domain, annual', /^Free (.*) registration/),
    ],
  },
  'lxc-vps-hosting': {
    lead: 'Your own Linux server on AMD EPYC, with full root and SSH access.',
    shot: 'vps',
    facts: [[['1', '8 vCPU'], 'AMD EPYC'], [['512 MB', '16 GB'], 'DDR4 memory'], [['10', '150 GB'], 'NVMe-backed SSD'], [['1', '16 TB'], 'monthly traffic']],
    reasons: [
      { title: 'Root access on the Linux of your choice', text: 'Ubuntu, Debian, Alpine, Enterprise Linux, openSUSE and more, over SSH.', mark: [...systems, logo.suse] },
      { title: 'Snapshots', text: 'Save the state of the server and restore it. 1 to 9 snapshots, depending on the plan.', mark: 'renew' },
      { title: 'Open-source applications', text: 'WordPress, Nextcloud, n8n, Supabase, Uptime Kuma and more, on your own domain with HTTPS.', mark: 'overview' },
    ],
    columns: [
      column('vCPU', /^(\d+) vCPU/), column('DDR4 memory', /^(.*) DDR4 RAM/), column('NVMe-backed SSD', /^(.*) NVMe-backed SSD/), column('Traffic', /^(.*) traffic/),
      column('Extra ports', /^(\d+) extra ports/), column('Snapshots', /^(\d+) snapshots?/),
    ],
    points: [[['1', '8 vCPU'], ['512 MB', '16 GB']], ['Full root access'], ['Snapshots']],
  },
  'database-hosting': {
    lead: 'Your own PostgreSQL, MariaDB, MongoDB, Redis or SQLite server, ready in a few minutes.',
    shot: 'db',
    facts: [['5 engines', 'same plans for each'], [['256 MB', '1 GB'], 'dedicated memory'], [['2', '25 GB'], 'NVMe storage'], ['7 daily backups', 'kept on every plan']],
    reasons: [
      { title: 'Dedicated container', text: 'One isolated container per database, with its own memory and storage.', mark: 'dedicated' },
      { title: 'Controlled access', text: 'Encrypted TLS connections and an IP allowlist.', mark: 'secure' },
      { title: 'Daily backups', text: 'Seven daily backups kept, backups on demand and one-click restore.', mark: 'renew' },
    ],
    columns: [column('vCPU', /^(\d+) vCPU/), column('Memory', /^(.*) RAM/), column('NVMe storage', /^(.*) NVMe storage/)],
  },
  'shared-hosting-directadmin': {
    lead: 'Web hosting with DirectAdmin, NVMe storage, LiteSpeed and free SSL.',
    shot: 'panel',
    facts: [[['5', '30'], 'websites'], [['10', '100 GB'], 'NVMe storage'], [['5', '50'], 'email accounts'], ['Free SSL', 'on every plan']],
    reasons: [
      { title: 'One-click installation', text: 'WordPress and other applications, installed with Softaculous.', mark: [logo.wordpress, logo.laravel] },
      { title: 'PHP, Node.js or Python', text: 'A choice of PHP versions, application hosting and SSH access.', mark: [logo.php, logo.node, logo.python] },
      freeDomain,
    ],
    columns: shared,
    points: [[['5', '30'], 'websites'], ['LiteSpeed Enterprise'], ['Free domain, first year']],
  },
  'shared-hosting-cpanel': {
    lead: 'Web hosting with cPanel, NVMe storage, AutoSSL and backups.',
    shot: 'cptools',
    facts: [[['5', '30'], 'websites'], [['10', '125 GB'], 'NVMe storage'], [['5', '50'], 'email accounts'], ['AutoSSL', 'on every plan']],
    reasons: [
      { title: 'PHP, Node.js or Python', text: 'With Git, a web terminal and jailed SSH.', mark: [logo.php, logo.node, logo.python] },
      protectedPlans,
      freeDomain,
    ],
    columns: [...shared, column('Apps', /^(\d+) Node.js\/Python apps/)],
    points: [[['5', '30'], 'websites'], ['AutoSSL', 'JetBackup 5'], ['Free domain, first year']],
  },
  'php-hosting': {
    lead: 'Hosting for PHP applications, with a choice of PHP version and control panel.',
    shot: 'php',
    facts: [[['10', '50'], 'PHP apps'], [['15', '200 GB'], 'NVMe storage'], [['10', '150'], 'databases'], ['2 panels', 'DirectAdmin or cPanel']],
    reasons: [
      { title: 'Choice of PHP version', text: 'Change it in your control panel. With DirectAdmin, the version applies to the whole hosting account.', mark: [logo.php] },
      bothPanels,
      { title: 'Database management', text: 'Every database is available in phpMyAdmin.', mark: 'data' },
    ],
    columns: apps(/^(\d+) PHP apps/),
    points: [[['10', '50'], 'PHP apps'], ['DirectAdmin or cPanel']],
  },
  'wordpress-hosting': {
    lead: 'WordPress hosting with WordPress preinstalled, on DirectAdmin or cPanel.',
    shot: 'wp',
    facts: [['Preinstalled', 'on every plan'], ['5 or more', 'websites'], ['15 GB and up', 'NVMe storage'], ['2 panels', 'DirectAdmin or cPanel']],
    reasons: [
      { title: 'WordPress preinstalled', text: 'Additional sites are installed with Softaculous.', mark: [logo.wordpress] },
      bothPanels,
      freeDomain,
    ],
    columns: shared,
    points: [['WordPress preinstalled'], ['DirectAdmin or cPanel']],
  },
  'nodejs-hosting': {
    lead: 'Run Node.js apps on cPanel, without managing a server.',
    shot: 'nodejs',
    facts: [[['10', '50'], 'Node.js apps'], ['npm', 'and Node.js Selector'], ['SSH, Git', 'and Web Terminal'], ['Free SSL', 'with AutoSSL']],
    reasons: [cpanelTools, protectedPlans, freeDomain],
    columns: apps(/^(\w+) Node.js apps?/),
    points: [[['10', '50'], 'Node.js apps'], ['npm', 'SSH', 'Git']],
  },
  'python-hosting': {
    lead: 'Run Python apps on cPanel, without managing a server.',
    shot: 'python',
    facts: [[['10', '50'], 'Python apps'], ['pip', 'and Python Selector'], ['SSH, Git', 'and Web Terminal'], ['Free SSL', 'with AutoSSL']],
    reasons: [cpanelTools, protectedPlans, freeDomain],
    columns: apps(/^(\w+) Python apps?/),
    points: [[['10', '50'], 'Python apps'], ['pip', 'SSH', 'Git']],
  },
  'laravel-hosting': {
    lead: 'Hosting for Laravel applications, with Laravel, Composer, Git and cron jobs.',
    shot: 'laravel',
    facts: [['Preinstalled', 'Laravel'], ['Composer', 'from the command line'], ['SSH, Git', 'and Web Terminal'], ['Cron jobs', 'for your scheduler']],
    reasons: [{ ...cpanelTools, text: 'Composer, SSH, Web Terminal and Git, available in cPanel.' }, protectedPlans, freeDomain],
    columns: apps(/^(\w+) Laravel apps?/),
    points: [['Laravel preinstalled'], ['Composer', 'Git', 'SSH']],
  },
  'free-hosting': {
    lead: 'Free hosting for one small website, on DirectAdmin. No credit card required.',
    shot: 'freesvc',
    facts: [['1 website', '1 domain or subdomain'], ['50 MB', 'storage'], ['500 MB', 'monthly traffic'], ['2', 'email accounts']],
    reasons: [freeForever, { title: 'Included resources', text: 'One website, one database and two mailboxes.', mark: 'overview' }, upgrade],
    points: [['1 website', '50 MB'], ['Free indefinitely']],
  },
  'free-vps': {
    lead: 'A small Linux server with root access, in France. No credit card required.',
    shot: 'freevps',
    facts: [['1 vCPU', 'LXC virtualization'], ['256 MB', 'memory'], ['3 GB', 'disk'], ['3 GB', 'monthly traffic']],
    reasons: [freeForever, { title: 'Full root access', text: 'SSH access, on the Linux distribution of your choice.', mark: systems }, upgrade],
    points: [['1 vCPU', '256 MB', '3 GB'], ['Full root access'], ['Free indefinitely']],
  },
  'kvm-vps-hosting': {
    lead: 'A full virtual machine with its own kernel and dedicated resources.',
    reasons: [
      { title: 'Fully isolated', text: 'Your own kernel, separate from every other customer.', mark: 'isolated' },
      { title: 'Dedicated resources', text: 'vCPU, memory and storage reserved for you.', mark: 'dedicated' },
      { title: 'Full root access', text: 'Install the Linux distribution of your choice.', mark: systems },
    ],
    points: [['Fully isolated'], ['Dedicated resources'], ['Full root access']],
  },
  'bare-metal-server': {
    lead: 'A physical server dedicated to your workload, with a choice of hardware.',
    reasons: [
      { title: 'Dedicated hardware', text: 'CPU, memory and storage reserved for your workload.', mark: 'dedicated' },
      { title: 'Fully isolated', text: 'Hardware not shared with other customers, with full root access.', mark: 'isolated' },
      { title: 'Migration assistance', text: 'Guidance for provisioning and migration.', mark: 'move' },
    ],
  },
  'email-hosting': {
    lead: 'Professional email on your own domain, without running a mail server.',
    shot: 'email',
    facts: [[['10', null], 'mailboxes'], [['100 MB', '10 GB'], 'per mailbox'], [['5', null], 'domains'], ['30% off', 'for 3 years']],
    reasons: [
      { title: 'Mailboxes on your domain', text: 'Mailboxes, aliases and forwarding on your own domains.', mark: 'mail' },
      { title: 'Webmail and mail apps', text: 'Roundcube webmail, or any mail app over IMAP and SMTP.', mark: 'webmail' },
      { title: 'Authentication and filtering', text: 'DKIM signing, SPF and DMARC guidance, spam and malware protection.', mark: 'secure' },
    ],
    columns: [
      column('Mailboxes', /^(\w+|No) (?:mailboxes|accounts|mailbox-count cap)/), column('Per mailbox', /^(.*?)(?: storage)? per mailbox/), column('Domains', /^(\w+) managed.domain/),
    ],
  },
  'domain-registration': {
    lead: 'Search for a name, check its price and register it.',
    shot: 'dns',
    reasons: [
      { title: 'Transparent prices', text: 'Registration, renewal and transfer prices shown before you order.', mark: 'cost' },
      { title: 'DNS management', text: 'Records for your website and your email in the dashboard.', mark: 'domain' },
      { title: 'Domain transfer', text: 'Assistance with transfers from another registrar.', mark: 'move' },
    ],
    columns: [column('Renewal', /^(.*) renewal/), column('Transfer', /^(.*) transfer/)],
  },
  'ssl-certificates': {
    lead: 'Free HTTPS with every hosting plan and VPS, renewed automatically.',
    shot: 'ssl',
    facts: [['$0', 'with hosting and VPS'], ['Automatic', 'renewal'], ['AutoSSL', 'cPanel and DirectAdmin'], ['Let’s Encrypt', 'on VPS Hosting (LXC)']],
    reasons: [
      { title: 'HTTPS for sites and APIs', text: 'Encrypted connections for your websites and your APIs.', mark: 'secure' },
      { title: 'Automatic renewal', text: 'Certificates are renewed before they expire.', mark: 'renew' },
      { title: 'Central overview', text: 'The status of every certificate, in the dashboard.', mark: 'overview' },
    ],
  },
}

/** Leads of the two pages that list several services. */
export const landingLeads: Record<string, string> = {
  'vps-hosting': 'Linux servers with root access: container, free or full virtual machine.',
  'shared-hosting': 'Web hosting by control panel or by language, with free SSL on every plan.',
}

/** Home page: one real screen per product. */
export const tour = {
  title: 'See what you get.',
  subtitle: 'The dashboard and the VPS portal, shown with example data.',
  tiles: [
    { href: '/services/lxc-vps-hosting', title: 'A terminal in your browser', text: 'Full root access to your VPS, without any software to install.', shot: 'term' },
    { href: '/shared-hosting', title: 'Web hosting', text: 'Domains, email, databases and SSL in one control panel.', shot: 'panelhome' },
    { href: '/email-hosting', title: 'Email on your own domain', text: 'Every mailbox, its storage and its webmail link.', shot: 'email' },
    { href: '/domain-registration', title: 'Domain names', text: 'Availability and renewal price before you order.', shot: 'domains' },
    { href: '/services/database-hosting', title: 'Five database engines', text: 'Each database in its own container, backed up daily.', shot: 'engines' },
    { href: '/docs/developer/mcp', title: 'Your AI assistant', text: 'You choose what Claude, ChatGPT or Gemini can access.', shot: 'ai' },
  ],
} as const

/** Labels around these texts. */
export const detailLabels = {
  range: '{from} to {to}', upTo: '{from} to unlimited', unlimited: 'Unlimited', weekly: 'Weekly', daily: 'Daily', standard: 'Standard', private: 'Private',
  extension: 'Extension', price: 'Price',
  common: 'Every plan includes', more: 'More limits by plan', billing: 'Billing and ordering',
  terminalText: 'Open a root session from the portal, with nothing to install.', screen: '{name}, real screen with example data',
} as const

const same = new Set(['1 vCPU', '50 MB', '500 MB', '256 MB', '3 GB', '2', '$0', 'npm', 'pip', 'SSH', 'Git', 'SSH, Git', 'Composer', 'AutoSSL', 'JetBackup 5', 'LiteSpeed Enterprise', 'Let’s Encrypt', 'Laravel', 'AMD EPYC', 'vCPU'])

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)
const upperFirst = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)

/** Every text that needs a translation, once. scripts/test-detail.ts checks that each language has them all. */
export function detailTexts(): string[] {
  const found = new Set<string>()
  const add = (value: DetailValue | undefined) => { if (typeof value === 'string' && !same.has(value)) found.add(value) }
  for (const content of Object.values(detailContent)) {
    add(content.lead)
    for (const [value, label] of content.facts ?? []) { add(value); add(label) }
    for (const { title, text } of content.reasons) { add(title); add(text) }
    for (const { label } of content.columns ?? []) add(label)
    for (const point of content.points ?? []) point.forEach(add)
  }
  Object.values(landingLeads).forEach(add)
  add(tour.title)
  add(tour.subtitle)
  for (const { title, text } of tour.tiles) { add(title); add(text) }
  Object.values(detailLabels).forEach(add)
  // "Websites" is read from "websites".
  return [...found].filter((text) => !found.has(lowerFirst(text)) || lowerFirst(text) === text)
}

const rightToLeft = new Set<KmerLocale>(['ar', 'fa', 'ur'])

/** Reads these texts in one language; an unknown text stays in English. */
export function detailCopy(locale: KmerLocale) {
  const table = (translations as Record<string, Record<string, string>>)[locale] ?? {}
  // Right-to-left pages: "10 GB" and "15%" keep their order inside the sentence.
  const isolate = (value: string) => (rightToLeft.has(locale) ? value.replace(/\d[\d.,]*(?:[%٪]| (?:TB|GB|MB|vCPU)\b)/g, '\u2066$&\u2069') : value)
  const units = (value: string) => isolate(locale === 'fr' ? value.replace(/(\d) TB\b/g, '$1 To').replace(/(\d) GB\b/g, '$1 Go').replace(/(\d) MB\b/g, '$1 Mo') : value)
  const text = (english: string) => {
    const lower = table[lowerFirst(english)]
    return units(table[english] ?? (lower ? upperFirst(lower, locale) : english))
  }
  const value = (entry: DetailValue) => {
    if (typeof entry === 'string') return text(entry)
    const [from, to] = entry
    return to === null ? text(detailLabels.upTo).replace('{from}', units(from)) : text(detailLabels.range).replace('{from}', units(from)).replace('{to}', units(to))
  }
  /** Heading of a table column. */
  const heading = (english: string) => (english === 'vCPU' ? english : upperFirst(text(english), locale))
  const unlimited = text(detailLabels.unlimited)
  return { text, value, heading, unlimited }
}
