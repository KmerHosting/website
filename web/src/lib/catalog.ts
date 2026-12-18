export type PricingPlan = {
  name: string
  price: string
  priceValue?: number
  cadence: string
  description: string
  features: string[]
  previewFeatures?: string[]
  /** Key of the plan's price in the live catalog (/api/live-catalog), set by lib/live-catalog.ts. */
  liveKey?: string
}

export type CatalogStatus = 'available' | 'coming-soon' | 'out-of-stock'
export type PricingCategory = 'Hosting' | 'Domains' | 'Email' | 'Other'

export function catalogStatusLabel(status?: CatalogStatus) {
  if (status === 'coming-soon') return 'Coming soon'
  if (status === 'out-of-stock') return 'Out of stock'
  return null
}

export function isCatalogUnavailable(status?: CatalogStatus) {
  return status === 'coming-soon' || status === 'out-of-stock'
}

export type PricingGroup = {
  eyebrow: string
  title: string
  note?: string
  /** Optional link shown right after the note (for example the Free Hosting rules in the docs). */
  noteLink?: { label: string; href: string }
  extraStorageNote?: string
  billingTerms?: Array<{
    label: string
    months: number
    discountPercent: number
  }>
  externalUrl?: string
  status?: CatalogStatus
  plans: PricingPlan[]
}

export type FeatureGroup = {
  title: string
  items: string[]
}

export type CatalogItem = {
  slug: string
  name: string
  shortDescription: string
  description: string
  benefits: string[]
  audience: string
  featureGroups: FeatureGroup[]
  pricing?: PricingGroup[]
  pricingCategory?: PricingCategory
  externalUrl?: string
  websiteUrl?: string
  status?: CatalogStatus
  serviceNote?: string
}

type SharedHostingPlanInput = {
  name: string
  price: number
  description: string
  storageGb: number
  emailAccounts: number
  databases: number
  ftpAccounts: number
  highlights: string[]
}

/**
 * Public, static Shared Hosting snapshot. The marketing site intentionally has
 * no checkout, account, or catalog backend: live plan activation, availability
 * and service management are authoritative in the Customer Dashboard.
 */
function sharedHostingPlan({
  name,
  price,
  description,
  storageGb,
  emailAccounts,
  databases,
  ftpAccounts,
  highlights,
}: SharedHostingPlanInput): PricingPlan {
  const quotaFeatures = [
    `${storageGb} GB NVMe SSD storage`,
    `${emailAccounts} email accounts`,
    `${databases} databases`,
    `${ftpAccounts} FTP accounts`,
    'Free first-year .com, .org, .pro or .net domain with annual billing',
  ]

  return {
    name,
    price: `$${price.toFixed(2)}`,
    priceValue: price,
    cadence: '/month',
    description,
    features: Array.from(new Set([...quotaFeatures, ...highlights])),
    previewFeatures: [quotaFeatures[0], ...highlights.slice(0, 2)],
  }
}

const databasePricing: PricingGroup = {
  eyebrow: 'Database Hosting',
  title: 'One database server, your engine',
  note: 'Same plans for every engine. MongoDB needs Standard or Pro. Daily backups included.',
  externalUrl: 'https://lxc.kmerhosting.com/dashboard/databases/new',
  plans: [
    { name: 'Starter', price: '$3.00', priceValue: 3, cadence: '/month', description: 'For side projects, bots and small apps.', features: ['1 vCPU', '256 MB RAM', '2 GB NVMe storage', 'TLS and IP allowlist', '7 daily backups'] },
    { name: 'Standard', price: '$6.00', priceValue: 6, cadence: '/month', description: 'For production websites and APIs.', features: ['1 vCPU', '512 MB RAM', '10 GB NVMe storage', 'TLS and IP allowlist', '7 daily backups'] },
    { name: 'Pro', price: '$12.00', priceValue: 12, cadence: '/month', description: 'For busy apps and larger datasets.', features: ['2 vCPU', '1 GB RAM', '25 GB NVMe storage', 'TLS and IP allowlist', '7 daily backups'] },
  ],
}

const freeVpsPricing: PricingGroup = {
  eyebrow: 'Free VPS',
  title: 'Free VPS (LXC)',
  note: 'Free while you’re active.',
  externalUrl: 'https://lxc.kmerhosting.com/dashboard/free-vps',
  plans: [
    { name: 'Free VPS', price: '$0.00', priceValue: 0, cadence: '/month', description: 'A small LXC server with root access. No credit card or payment needed.', features: ['1 vCPU', '256 MB RAM', '3 GB disk', '3 GB traffic per month', '200 Mbit/s network port', 'No snapshots', 'Root access', 'One Free VPS per account'] },
  ],
}

const lxcPricing: PricingGroup = {
  eyebrow: 'VPS - LXC',
  title: 'Lightweight Linux containers',
  note: 'LXC plans include monthly billing, traffic quotas and snapshots.',
  externalUrl: 'https://lxc.kmerhosting.com',
  plans: [
    { name: 'Tiny 512', price: '$1.00', priceValue: 1.00, cadence: '/month', description: 'For small bots, cron jobs and learning.', features: ['1 vCPU AMD EPYC', '512 MB DDR4 RAM', '10 GB NVMe-backed SSD', '1 TB traffic', '200 Mbit/s network port', '5 extra ports (TCP/UDP)', '1 snapshot'], previewFeatures: ['1 vCPU AMD EPYC', '512 MB DDR4 RAM', 'Full root and SSH'] },
    { name: 'Tiny 1G', price: '$1.99', priceValue: 1.99, cadence: '/month', description: 'For personal websites and small APIs.', features: ['1 vCPU AMD EPYC', '1 GB DDR4 RAM', '20 GB NVMe-backed SSD', '2 TB traffic', '200 Mbit/s network port', '10 extra ports (TCP/UDP)', '1 snapshot'], previewFeatures: ['1 vCPU AMD EPYC', '1 GB DDR4 RAM', 'Full root and SSH'] },
    { name: 'Tiny 2G', price: '$2.99', priceValue: 2.99, cadence: '/month', description: 'For blogs, development and Discord bots.', features: ['1 vCPU AMD EPYC', '2 GB DDR4 RAM', '30 GB NVMe-backed SSD', '3 TB traffic', '200 Mbit/s network port', '20 extra ports (TCP/UDP)', '2 snapshots'], previewFeatures: ['1 vCPU AMD EPYC', '2 GB DDR4 RAM', '2 snapshots'] },
    { name: 'Tiny 4G', price: '$4.99', priceValue: 4.99, cadence: '/month', description: 'For small production apps and staging.', features: ['2 vCPU AMD EPYC', '4 GB DDR4 RAM', '50 GB NVMe-backed SSD', '5 TB traffic', '200 Mbit/s network port', '20 extra ports (TCP/UDP)', '3 snapshots'], previewFeatures: ['2 vCPU AMD EPYC', '4 GB DDR4 RAM', '3 snapshots'] },
    { name: 'Tiny 8G', price: '$8.99', priceValue: 8.99, cadence: '/month', description: 'For busy sites and multi-service stacks.', features: ['4 vCPU AMD EPYC', '8 GB DDR4 RAM', '100 GB NVMe-backed SSD', '8 TB traffic', '200 Mbit/s network port', '30 extra ports (TCP/UDP)', '5 snapshots'], previewFeatures: ['4 vCPU AMD EPYC', '8 GB DDR4 RAM', '5 snapshots'] },
    { name: 'Tiny 12G', price: '$12.99', priceValue: 12.99, cadence: '/month', description: 'For larger production apps and databases.', features: ['6 vCPU AMD EPYC', '12 GB DDR4 RAM', '120 GB NVMe-backed SSD', '12 TB traffic', '200 Mbit/s network port', '30 extra ports (TCP/UDP)', '7 snapshots'], previewFeatures: ['6 vCPU AMD EPYC', '12 GB DDR4 RAM', '7 snapshots'] },
    { name: 'Tiny 16G', price: '$14.99', priceValue: 14.99, cadence: '/month', description: 'For high-traffic apps and multi-service stacks.', features: ['8 vCPU AMD EPYC', '16 GB DDR4 RAM', '150 GB NVMe-backed SSD', '16 TB traffic', '200 Mbit/s network port', '30 extra ports (TCP/UDP)', '9 snapshots'], previewFeatures: ['8 vCPU AMD EPYC', '16 GB DDR4 RAM', '9 snapshots'] },
  ],
}

const emailPricing: PricingGroup = {
  eyebrow: 'Email Hosting',
  title: 'Professional mailboxes',
  billingTerms: [
    { label: '1 year', months: 12, discountPercent: 10 },
    { label: '2 years', months: 24, discountPercent: 20 },
    { label: '3 years', months: 36, discountPercent: 30 },
  ],
  externalUrl: 'https://dash.kmerhosting.com/email-hosting/',
  plans: [
    { name: 'Mail Starter', price: '$1.99', priceValue: 1.99, cadence: '/month', description: 'A focused mailbox setup for small teams.', features: ['10 mailboxes', '100 MB per mailbox', '5 managed domains', 'Roundcube, IMAP and SMTP'] },
    { name: 'Mail Plus', price: '$3.95', priceValue: 3.95, cadence: '/month', description: 'More mailboxes for a growing business.', features: ['30 mailboxes', '1 GB per mailbox', '15 managed domains', 'Aliases, forwarding and auto-replies'] },
    { name: 'Mail Pro', price: '$5.95', priceValue: 5.95, cadence: '/month', description: 'A larger workspace for active teams.', features: ['200 mailboxes', '5 GB per mailbox', '100 managed domains', 'Search, mailing lists and filtering'] },
    { name: 'Mail Enterprise', price: '$9.00', priceValue: 9, cadence: '/month', description: 'Flexible capacity for larger organizations.', features: ['Unlimited accounts', '10 GB per mailbox', 'Unlimited managed domains', '+30 GB mailbox storage add-ons'] },
  ],
}

const domainPricing: PricingGroup = {
  eyebrow: 'Domain Registration',
  title: 'Popular domain extensions',
  note: 'Prices are a frontend preview from the KmerHosting domain catalog. Search and order from the Customer Dashboard Domains workspace.',
  externalUrl: 'https://dash.kmerhosting.com/domains/',
  plans: [
    { name: '.com', price: '$15.59', priceValue: 15.59, cadence: 'registration', description: 'The familiar choice for businesses and projects.', features: ['$15.98 renewal', '$15.07 transfer'] },
    { name: '.net', price: '$18.19', priceValue: 18.19, cadence: 'registration', description: 'A trusted option for networks and technology.', features: ['$18.22 renewal', '$18.22 transfer'] },
    { name: '.org', price: '$12.99', priceValue: 12.99, cadence: 'registration', description: 'A strong fit for communities and organizations.', features: ['$18.19 renewal', '$18.19 transfer'] },
    { name: '.io', price: '$58.49', priceValue: 58.49, cadence: 'registration', description: 'A recognizable extension for technology teams.', features: ['$84.37 renewal', '$84.37 transfer'] },
    { name: '.co', price: '$25.34', priceValue: 25.34, cadence: 'registration', description: 'A concise domain for companies and brands.', features: ['$50.69 renewal', '$50.69 transfer'] },
    { name: '.dev', price: '$26.56', priceValue: 26.56, cadence: 'registration', description: 'Built for developers and technical products.', features: ['$26.56 renewal', '$26.56 transfer'] },
  ],
}

const directAdminSharedPricing: PricingGroup = {
  eyebrow: 'Shared Hosting with DirectAdmin',
  title: 'DirectAdmin shared hosting plans',
  extraStorageNote: 'Extra storage on paid plans: 30 GB blocks at $1.00/month each, up to 300 GB. Live order limits are confirmed in the Customer Dashboard',
  note: 'Static frontend snapshot aligned with the Shared Hosting catalog. Annual paid plans include one first-year .com, .org, .pro or .net domain. Normal domain renewal pricing applies after year one. The Customer Dashboard is authoritative for live features, limits, availability and ordering.',
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'DA Starter', price: 2.99, description: 'For small sites and lightweight projects.', storageGb: 10, emailAccounts: 5, databases: 5, ftpAccounts: 5, highlights: ['CloudLinux isolation', 'Jailed SSH access', 'Multiple PHP Selector', 'Node.js access', 'Python access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', '5 websites', '100 GB monthly bandwidth', '100,000 inodes', '10 subdomains', '2 domain pointers', '10 email forwarders', '2 mailing lists', '5 autoresponders', 'SSL certificate management', 'DNS management', 'CGI access', 'REST API access', 'Evolution control panel', 'Resource-limit protection'] }),
    sharedHostingPlan({ name: 'DA Growth', price: 3.99, description: 'More storage and room for growing sites.', storageGb: 25, emailAccounts: 15, databases: 15, ftpAccounts: 15, highlights: ['CloudLinux isolation', 'Jailed SSH access', 'Multiple PHP Selector', 'Node.js access', 'Python access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', '15 websites', '250 GB monthly bandwidth', '250,000 inodes', '25 subdomains', '5 domain pointers', '30 email forwarders', '5 mailing lists', '15 autoresponders', 'SSL certificate management', 'DNS management', 'CGI access', 'REST API access', 'Evolution control panel', 'Resource-limit protection'] }),
    sharedHostingPlan({ name: 'DA Pro', price: 4.99, description: 'For established sites and larger workloads.', storageGb: 50, emailAccounts: 35, databases: 35, ftpAccounts: 35, highlights: ['CloudLinux isolation', 'Jailed SSH access', 'Multiple PHP Selector', 'Node.js access', 'Python access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', '20 websites', '500 GB monthly bandwidth', '500,000 inodes', '50 subdomains', '10 domain pointers', '75 email forwarders', '10 mailing lists', '35 autoresponders', 'SSL certificate management', 'DNS management', 'CGI access', 'REST API access', 'Evolution control panel', 'Resource-limit protection'] }),
    sharedHostingPlan({ name: 'DA Business', price: 7.99, description: 'Higher capacity for business websites.', storageGb: 100, emailAccounts: 50, databases: 50, ftpAccounts: 50, highlights: ['CloudLinux isolation', 'Jailed SSH access', 'Multiple PHP Selector', 'Node.js access', 'Python access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', '30 websites', '1 TB monthly bandwidth', '1,000,000 inodes', '100 subdomains', '20 domain pointers', '150 email forwarders', '20 mailing lists', '50 autoresponders', 'SSL certificate management', 'DNS management', 'CGI access', 'REST API access', 'Evolution control panel', 'Resource-limit protection'] }),
  ],
}

const cpanelSharedPricing: PricingGroup = {
  eyebrow: 'Shared Hosting with cPanel',
  title: 'cPanel shared hosting plans',
  extraStorageNote: 'Extra storage on paid plans: 30 GB blocks at $1.00/month each, up to 300 GB. Live order limits are confirmed in the Customer Dashboard',
  note: 'Static frontend snapshot. Annual paid plans include one first-year .com, .org, .pro or .net domain. Normal domain renewal pricing applies after year one. Confirm live availability, plan limits and the final order total in the Customer Dashboard.',
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel Starter', price: 4.99, description: 'For small sites that prefer cPanel.', storageGb: 10, emailAccounts: 5, databases: 5, ftpAccounts: 5, highlights: ['5 websites', '100 GB monthly bandwidth', 'CloudLinux isolation', 'Jailed SSH access', 'Web Terminal', 'Multiple PHP Selector', 'Node.js access', 'Python access', '5 Node.js/Python apps', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Unlimited subdomains', 'Remote database access', 'Git Version Control', 'REST API access'] }),
    sharedHostingPlan({ name: 'cPanel Growth', price: 6.99, description: 'More capacity with familiar cPanel tools.', storageGb: 25, emailAccounts: 15, databases: 15, ftpAccounts: 15, highlights: ['15 websites', '250 GB monthly bandwidth', 'CloudLinux isolation', 'Jailed SSH access', 'Web Terminal', 'Multiple PHP Selector', 'Node.js access', 'Python access', '10 Node.js/Python apps', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Unlimited subdomains', 'Remote database access', 'Git Version Control', 'REST API access'] }),
    sharedHostingPlan({ name: 'cPanel Pro', price: 10.99, description: 'For larger cPanel workloads.', storageGb: 60, emailAccounts: 35, databases: 35, ftpAccounts: 35, highlights: ['20 websites', '500 GB monthly bandwidth', 'CloudLinux isolation', 'Jailed SSH access', 'Web Terminal', 'Multiple PHP Selector', 'Node.js access', 'Python access', '15 Node.js/Python apps', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Unlimited subdomains', 'Remote database access', 'Git Version Control', 'REST API access'] }),
    sharedHostingPlan({ name: 'cPanel Business', price: 15.99, description: 'High-capacity cPanel shared hosting.', storageGb: 125, emailAccounts: 50, databases: 50, ftpAccounts: 50, highlights: ['30 websites', '~1 TB monthly bandwidth', 'CloudLinux isolation', 'Jailed SSH access', 'Web Terminal', 'Multiple PHP Selector', 'Node.js access', 'Python access', '20 Node.js/Python apps', 'phpMyAdmin', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Unlimited subdomains', 'Remote database access', 'Git Version Control', 'REST API access'] }),
  ],
}

const freeHostingPricing: PricingGroup = {
  eyebrow: 'Free Hosting',
  title: 'Free shared hosting',
  note: 'Free while you’re active.',
  noteLink: { label: 'Learn about the inactivity rules', href: 'https://kmerhosting.com/docs/services/free-hosting#inactivity-lifecycle' },
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    { name: 'Free Hosting DirectAdmin', price: '$0.00', priceValue: 0, cadence: '/month', description: 'A small DirectAdmin website. No credit card or payment needed.', features: ['50 MB storage', '1 domain or subdomain', '2 professional email accounts', '1 MySQL database', '2 FTP accounts', '1 website', '500 MB monthly traffic', 'One Free Hosting service per account'] },
  ],
}

const sharedHostingSnapshotNote = 'Static frontend snapshot. Annual paid plans include one first-year .com, .org, .pro or .net domain. Normal domain renewal pricing applies after year one. Confirm live availability, plan limits and the final order total in the Customer Dashboard.'

const directAdminPhpPricing: PricingGroup = {
  eyebrow: 'PHP Hosting with DirectAdmin',
  title: 'DirectAdmin PHP hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'PHP Starter', price: 2.49, description: 'Focused PHP hosting for small websites and applications.', storageGb: 15, emailAccounts: 10, databases: 10, ftpAccounts: 10, highlights: ['10 PHP apps', '150 GB monthly bandwidth', 'Multiple PHP Selector', 'phpMyAdmin', 'LiteSpeed Enterprise', 'CloudLinux isolation', 'Softaculous App Installer'] }),
    sharedHostingPlan({ name: 'PHP Growth', price: 3.49, description: 'More resources for growing PHP sites and applications.', storageGb: 40, emailAccounts: 25, databases: 25, ftpAccounts: 25, highlights: ['20 PHP apps', '350 GB monthly bandwidth', 'Multiple PHP Selector', 'phpMyAdmin', 'LiteSpeed Enterprise', 'CloudLinux isolation', 'Softaculous App Installer'] }),
    sharedHostingPlan({ name: 'PHP Pro', price: 6.99, description: 'Premium PHP hosting with SSH and higher application limits.', storageGb: 80, emailAccounts: 50, databases: 75, ftpAccounts: 50, highlights: ['30 PHP apps', '750 GB monthly bandwidth', 'Multiple PHP Selector', 'Jailed SSH access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'CloudLinux isolation'] }),
    sharedHostingPlan({ name: 'PHP Business', price: 10.99, description: 'Business PHP hosting for larger sites and workloads.', storageGb: 150, emailAccounts: 75, databases: 150, ftpAccounts: 100, highlights: ['50 PHP apps', '1.5 TB monthly bandwidth', 'Multiple PHP Selector', 'Jailed SSH access', 'phpMyAdmin', 'LiteSpeed Enterprise', 'CloudLinux isolation'] }),
  ],
}

const cpanelPhpPricing: PricingGroup = {
  eyebrow: 'PHP Hosting with cPanel',
  title: 'cPanel PHP hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel PHP Starter', price: 6.99, description: 'cPanel PHP hosting for small sites that need the cPanel toolset.', storageGb: 20, emailAccounts: 10, databases: 10, ftpAccounts: 10, highlights: ['10 PHP apps', '150 GB monthly bandwidth', 'Multiple PHP Selector', 'phpMyAdmin', 'Softaculous App Installer', 'AutoSSL', 'CloudLinux isolation'] }),
    sharedHostingPlan({ name: 'cPanel PHP Growth', price: 9.99, description: 'More cPanel resources for growing PHP sites and applications.', storageGb: 50, emailAccounts: 25, databases: 25, ftpAccounts: 25, highlights: ['20 PHP apps', '400 GB monthly bandwidth', 'Multiple PHP Selector', 'phpMyAdmin', 'Git Version Control', 'AutoSSL', 'CloudLinux isolation'] }),
    sharedHostingPlan({ name: 'cPanel PHP Pro', price: 14.99, description: 'Premium cPanel PHP hosting with SSH, Git and higher application limits.', storageGb: 100, emailAccounts: 50, databases: 75, ftpAccounts: 50, highlights: ['30 PHP apps', '800 GB monthly bandwidth', 'Multiple PHP Selector', 'Jailed SSH access', 'Web Terminal', 'Git Version Control', 'AutoSSL'] }),
    sharedHostingPlan({ name: 'cPanel PHP Business', price: 21.99, description: 'High-capacity cPanel PHP hosting for demanding business workloads.', storageGb: 200, emailAccounts: 100, databases: 150, ftpAccounts: 100, highlights: ['50 PHP apps', '2 TB monthly bandwidth', 'Multiple PHP Selector', 'Jailed SSH access', 'Web Terminal', 'Git Version Control', 'AutoSSL'] }),
  ],
}

const directAdminWordPressPricing: PricingGroup = {
  eyebrow: 'WordPress Hosting with DirectAdmin',
  title: 'DirectAdmin WordPress hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'WordPress Starter', price: 3.49, description: 'WordPress-focused DirectAdmin hosting for a small site.', storageGb: 15, emailAccounts: 10, databases: 5, ftpAccounts: 5, highlights: ['5 websites', '200 GB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Multiple PHP Selector', 'phpMyAdmin', 'LiteSpeed Enterprise'] }),
    sharedHostingPlan({ name: 'WordPress Growth', price: 4.99, description: 'More resources for a growing WordPress site or portfolio.', storageGb: 40, emailAccounts: 20, databases: 10, ftpAccounts: 15, highlights: ['15 websites', '400 GB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Multiple PHP Selector', 'phpMyAdmin', 'LiteSpeed Enterprise'] }),
    sharedHostingPlan({ name: 'WordPress Pro', price: 7.99, description: 'Premium WordPress hosting with higher site and database limits.', storageGb: 80, emailAccounts: 40, databases: 25, ftpAccounts: 30, highlights: ['30 websites', '800 GB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Jailed SSH access', 'phpMyAdmin', 'LiteSpeed Enterprise'] }),
    sharedHostingPlan({ name: 'WordPress Business', price: 11.99, description: 'Business WordPress hosting for larger content and commerce workloads.', storageGb: 160, emailAccounts: 75, databases: 50, ftpAccounts: 60, highlights: ['50 websites', '1.6 TB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Jailed SSH access', 'phpMyAdmin', 'LiteSpeed Enterprise'] }),
  ],
}

const cpanelWordPressPricing: PricingGroup = {
  eyebrow: 'WordPress Hosting with cPanel',
  title: 'cPanel WordPress hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel WordPress Starter', price: 6.99, description: 'WordPress-focused cPanel hosting for a small site with managed security tooling.', storageGb: 25, emailAccounts: 10, databases: 5, ftpAccounts: 10, highlights: ['5 websites', '250 GB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Multiple PHP Selector', 'phpMyAdmin', 'AutoSSL'] }),
    sharedHostingPlan({ name: 'cPanel WordPress Growth', price: 9.49, description: 'More cPanel capacity for growing WordPress sites.', storageGb: 60, emailAccounts: 25, databases: 15, ftpAccounts: 25, highlights: ['15 websites', '600 GB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Multiple PHP Selector', 'phpMyAdmin', 'AutoSSL'] }),
    sharedHostingPlan({ name: 'cPanel WordPress Pro', price: 14.49, description: 'Premium cPanel WordPress hosting with SSH and Git controls.', storageGb: 120, emailAccounts: 50, databases: 30, ftpAccounts: 50, highlights: ['30 websites', '1.2 TB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Jailed SSH access', 'Web Terminal', 'Git Version Control'] }),
    sharedHostingPlan({ name: 'cPanel WordPress Business', price: 21.49, description: 'Business WordPress hosting for high-capacity site portfolios.', storageGb: 240, emailAccounts: 100, databases: 60, ftpAccounts: 100, highlights: ['50 websites', '2.4 TB monthly bandwidth', 'WordPress preinstalled', 'Softaculous WordPress installer', 'Jailed SSH access', 'Web Terminal', 'Git Version Control'] }),
  ],
}

const nodejsCpanelPricing: PricingGroup = {
  eyebrow: 'Node.js Hosting with cPanel',
  title: 'cPanel Node.js hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel Node.js Starter', price: 9.99, description: 'cPanel Node.js hosting for small applications using the CloudLinux Node.js runtime.', storageGb: 25, emailAccounts: 5, databases: 10, ftpAccounts: 10, highlights: ['250 GB monthly bandwidth', '10 Node.js apps', 'npm access', 'CloudLinux Node.js Selector', 'Jailed SSH access', 'Git Version Control'] }),
    sharedHostingPlan({ name: 'cPanel Node.js Growth', price: 14.99, description: 'More capacity for growing Node.js applications.', storageGb: 60, emailAccounts: 10, databases: 25, ftpAccounts: 20, highlights: ['600 GB monthly bandwidth', '20 Node.js apps', 'npm access', 'CloudLinux Node.js Selector', 'Jailed SSH access', 'Git Version Control'] }),
    sharedHostingPlan({ name: 'cPanel Node.js Pro', price: 21.99, description: 'Premium Node.js hosting with higher application limits.', storageGb: 120, emailAccounts: 25, databases: 50, ftpAccounts: 40, highlights: ['1.2 TB monthly bandwidth', '30 Node.js apps', 'npm access', 'CloudLinux Node.js Selector', 'Jailed SSH access', 'Git Version Control'] }),
    sharedHostingPlan({ name: 'cPanel Node.js Business', price: 32.99, description: 'Business Node.js hosting for larger application portfolios.', storageGb: 250, emailAccounts: 50, databases: 100, ftpAccounts: 75, highlights: ['2.5 TB monthly bandwidth', '50 Node.js apps', 'npm access', 'CloudLinux Node.js Selector', 'Jailed SSH access', 'Git Version Control'] }),
  ],
}

const pythonCpanelPricing: PricingGroup = {
  eyebrow: 'Python Hosting with cPanel',
  title: 'cPanel Python hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel Python Starter', price: 9.99, description: 'cPanel Python hosting for small applications using the CloudLinux Python runtime.', storageGb: 25, emailAccounts: 5, databases: 10, ftpAccounts: 10, highlights: ['250 GB monthly bandwidth', '10 Python apps', 'Python CLI', 'pip access', 'CloudLinux Python Selector', 'Jailed SSH access'] }),
    sharedHostingPlan({ name: 'cPanel Python Growth', price: 14.99, description: 'More capacity for growing Python applications.', storageGb: 60, emailAccounts: 10, databases: 25, ftpAccounts: 20, highlights: ['600 GB monthly bandwidth', '20 Python apps', 'Python CLI', 'pip access', 'CloudLinux Python Selector', 'Jailed SSH access'] }),
    sharedHostingPlan({ name: 'cPanel Python Pro', price: 21.99, description: 'Premium Python hosting with higher application limits.', storageGb: 120, emailAccounts: 25, databases: 50, ftpAccounts: 40, highlights: ['1.2 TB monthly bandwidth', '30 Python apps', 'Python CLI', 'pip access', 'CloudLinux Python Selector', 'Jailed SSH access'] }),
    sharedHostingPlan({ name: 'cPanel Python Business', price: 32.99, description: 'Business Python hosting for larger application portfolios.', storageGb: 250, emailAccounts: 50, databases: 100, ftpAccounts: 75, highlights: ['2.5 TB monthly bandwidth', '50 Python apps', 'Python CLI', 'pip access', 'CloudLinux Python Selector', 'Jailed SSH access'] }),
  ],
}

const laravelCpanelPricing: PricingGroup = {
  eyebrow: 'Laravel Hosting with cPanel',
  title: 'cPanel Laravel hosting plans',
  note: sharedHostingSnapshotNote,
  externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
  plans: [
    sharedHostingPlan({ name: 'cPanel Laravel Starter', price: 8.99, description: 'Laravel-focused cPanel hosting for a small application.', storageGb: 30, emailAccounts: 10, databases: 20, ftpAccounts: 10, highlights: ['10 Laravel apps', '300 GB monthly bandwidth', 'Laravel preinstalled', 'Composer CLI access', 'Multiple PHP Selector', 'Jailed SSH access', 'Cron jobs'] }),
    sharedHostingPlan({ name: 'cPanel Laravel Growth', price: 12.99, description: 'More cPanel capacity for a growing Laravel application.', storageGb: 75, emailAccounts: 25, databases: 50, ftpAccounts: 25, highlights: ['20 Laravel apps', '750 GB monthly bandwidth', 'Laravel preinstalled', 'Composer CLI access', 'Multiple PHP Selector', 'Jailed SSH access', 'Cron jobs'] }),
    sharedHostingPlan({ name: 'cPanel Laravel Pro', price: 18.99, description: 'Premium Laravel hosting with higher application and database limits.', storageGb: 150, emailAccounts: 50, databases: 125, ftpAccounts: 50, highlights: ['30 Laravel apps', '1.5 TB monthly bandwidth', 'Laravel preinstalled', 'Composer CLI access', 'Multiple PHP Selector', 'Jailed SSH access', 'Cron jobs'] }),
    sharedHostingPlan({ name: 'cPanel Laravel Business', price: 27.99, description: 'Business Laravel hosting for high-capacity application portfolios.', storageGb: 300, emailAccounts: 100, databases: 250, ftpAccounts: 100, highlights: ['50 Laravel apps', '3 TB monthly bandwidth', 'Laravel preinstalled', 'Composer CLI access', 'Multiple PHP Selector', 'Jailed SSH access', 'Cron jobs'] }),
  ],
}

const directAdminResellerPricing: PricingGroup = {
  eyebrow: 'Reseller Hosting with DirectAdmin',
  title: 'DirectAdmin reseller hosting plans',
  note: 'Choose monthly, quarterly, semi-annual or annual billing. Order and manage Reseller Hosting from the central Dashboard. Want a demo account before purchasing? Contact KmerHosting Support. Reseller partners get a 15% to 30% discount and can order Reseller VPS Server pools: see the Partner Program.',
  extraStorageNote: 'Additional storage is available through KmerHosting Support at $0.005 per GB per month.',
  billingTerms: [
    { label: 'Monthly', months: 1, discountPercent: 0 },
    { label: 'Quarterly', months: 3, discountPercent: 5 },
    { label: 'Semi-annual', months: 6, discountPercent: 10 },
    { label: 'Annual', months: 12, discountPercent: 15 },
  ],
  externalUrl: 'https://dash.kmerhosting.com/reseller-hosting/',
  plans: [
    { name: 'Launch', price: '$4.99', priceValue: 4.99, cadence: '/month', description: 'Start a white-label hosting business with your first client accounts.', features: ['10 GB NVMe storage', '15 DirectAdmin accounts', '100 GB monthly bandwidth', 'Full panel customization', 'Real-time Imunify360 protection', 'Unlimited free SSL certificates', 'Unlimited inodes, websites and databases', 'Softaculous with 400+ applications', 'Weekly JetBackup backups', 'Multiple PHP Selector', 'Node.js Selector', 'Python Selector', 'Jailed SSH access', 'DirectAdmin REST API access', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Overselling enabled', '100% white labeled', 'Free .com registration with annual subscription', 'Standard nameservers'], previewFeatures: ['15 DirectAdmin accounts', '10 GB NVMe', '100 GB monthly bandwidth'] },
    { name: 'Scale', price: '$9.99', priceValue: 9.99, cadence: '/month', description: 'Add storage and bandwidth capacity as your client base grows.', features: ['25 GB NVMe storage', '30 DirectAdmin accounts', '250 GB monthly bandwidth', 'Full panel customization', 'Real-time Imunify360 protection', 'Unlimited free SSL certificates', 'Unlimited inodes, websites and databases', 'Softaculous with 400+ applications', 'Weekly JetBackup backups', 'Multiple PHP Selector', 'Node.js Selector', 'Python Selector', 'Jailed SSH access', 'DirectAdmin REST API access', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Overselling enabled', '100% white labeled', 'Free .com registration with annual subscription', 'Standard nameservers'], previewFeatures: ['30 DirectAdmin accounts', '25 GB NVMe', '250 GB monthly bandwidth'] },
    { name: 'Pro', price: '$15.00', priceValue: 15, cadence: '/month', description: 'More storage and bandwidth with private nameservers and daily backups.', features: ['80 GB NVMe storage', '80 DirectAdmin accounts', '1 TB monthly bandwidth', 'Full panel customization', 'Real-time Imunify360 protection', 'Unlimited free SSL certificates', 'Unlimited inodes, websites and databases', 'Softaculous with 400+ applications', 'Daily JetBackup backups', 'Multiple PHP Selector', 'Node.js Selector', 'Python Selector', 'Jailed SSH access', 'DirectAdmin REST API access', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Overselling enabled', '100% white labeled', 'Free .com, .net or .org registration with annual subscription', 'Private nameservers included'], previewFeatures: ['80 DirectAdmin accounts', '80 GB NVMe', '1 TB monthly bandwidth'] },
    { name: 'Agency', price: '$20.00', priceValue: 20, cadence: '/month', description: 'High-capacity reseller hosting for larger client portfolios.', features: ['150 GB NVMe storage', '100 DirectAdmin accounts', '2 TB monthly bandwidth', 'Full panel customization', 'Real-time Imunify360 protection', 'Unlimited free SSL certificates', 'Unlimited inodes, websites and databases', 'Softaculous with 400+ applications', 'Daily JetBackup backups', 'Multiple PHP Selector', 'Node.js Selector', 'Python Selector', 'Jailed SSH access', 'DirectAdmin REST API access', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Overselling enabled', '100% white labeled', 'Free .com, .net or .org registration with annual subscription', 'Private nameservers included'], previewFeatures: ['100 DirectAdmin accounts', '150 GB NVMe', '2 TB monthly bandwidth'] },
    { name: 'Unlimited', price: '$29.99', priceValue: 29.99, cadence: '/month', description: 'Unlimited DirectAdmin accounts and unlimited monthly bandwidth for the largest client base.', features: ['250 GB NVMe storage', 'Unlimited DirectAdmin accounts', 'Unlimited monthly bandwidth', 'Full panel customization', 'Real-time Imunify360 protection', 'Unlimited free SSL certificates', 'Unlimited inodes, websites and databases', 'Softaculous with 400+ applications', 'Daily JetBackup backups', 'Multiple PHP Selector', 'Node.js Selector', 'Python Selector', 'Jailed SSH access', 'DirectAdmin REST API access', 'LiteSpeed Enterprise', 'Premium Site Builder', 'Overselling enabled', '100% white labeled', 'Free .com, .net or .org registration with annual subscription', 'Private nameservers included'], previewFeatures: ['Unlimited DirectAdmin accounts', '250 GB NVMe', 'Unlimited monthly bandwidth'] },
  ],
}

export const services: CatalogItem[] = [
  {
    slug: 'domain-registration', name: 'Domain Registration',
    pricingCategory: 'Domains',
    shortDescription: 'Register and manage domains with DNS controls, transfers and renewals.',
    description: 'Secure your digital identity with straightforward domain registration, DNS management, transfers and renewal support.',
    benefits: ['Provider-backed domain pricing', 'DNS management and transfers', 'Central Dashboard ordering and management'],
    audience: 'Creators, businesses and developers launching a reliable web presence.',
    externalUrl: 'https://dash.kmerhosting.com/domains/', pricing: [domainPricing],
    featureGroups: [{ title: 'Domain management', items: ['Popular and country-code extensions', 'Registration, renewal and transfer support', 'DNS record management', 'Clear pricing before you order'] }, { title: 'Launch with confidence', items: ['Use your domain for websites and email', 'Keep renewals visible and organized', 'Get help when you move an existing domain'] }],
  },
  {
    slug: 'email-hosting', name: 'Email Hosting',
    pricingCategory: 'Email',
    shortDescription: 'Professional mailboxes with Roundcube, IMAP/SMTP, filtering and backups.',
    description: 'Give your team professional email on your own domain with dependable access through Roundcube, IMAP and SMTP.',
    benefits: ['Custom-domain mailboxes', 'Roundcube, IMAP and SMTP access', 'Central Dashboard ordering and management'],
    audience: 'Teams that need professional communication without managing mail infrastructure.',
    externalUrl: 'https://dash.kmerhosting.com/email-hosting/', pricing: [emailPricing],
    featureGroups: [{ title: 'Mailbox experience', items: ['Roundcube webmail', 'IMAP and SMTP access', 'ManageSieve filtering', 'Aliases, forwarding and mailing lists', 'Automatic replies and full-text search'] }, { title: 'Mail security', items: ['DKIM signing', 'SPF and DMARC guidance', 'TLS encryption', 'Spam and malware protection', 'Automatic backups and renewal reminders', 'Automatic mail client configuration'] }],
  },
  {
    slug: 'lxc-vps-hosting', name: 'VPS Hosting (LXC)',
    pricingCategory: 'Hosting',
    shortDescription: 'AMD EPYC VPS Hosting (LXC) with DDR4 RAM, root access, snapshots and NVMe-backed SSD storage.',
    description: 'Deploy Linux applications on lightweight VPS Hosting (LXC) powered by AMD EPYC compute, DDR4 memory and NVMe-backed SSD storage, with full root and SSH access.',
    benefits: ['AMD EPYC compute and DDR4 memory', 'Full root and SSH access', 'NVMe-backed SSD storage and snapshots', 'One-click open-source apps with a free HTTPS subdomain'],
    audience: 'Developers, agencies and businesses that need control beyond shared hosting.',
    externalUrl: 'https://lxc.kmerhosting.com',
    serviceNote: 'VPS support is limited to the server services expressly included in the applicable plan. Managed support, where included, does not mean KmerHosting operates the VPS as a remote workstation or executes arbitrary customer-provided commands, scripts, binaries, containers or unsupported third-party software. Common third-party software assistance may be provided on a best-effort basis when reasonably supportable and low risk. See the Support page for the full scope.',
    pricing: [lxcPricing],
    featureGroups: [{ title: 'Compute and network', items: ['Modern AMD EPYC vCPU allocations', 'DDR4 memory on every plan', 'Fast NVMe-backed SSD storage', '200 Mbit/s network port', 'Choose your server (host77 or host173) when you order', 'Shared IPv4 per server with reserved ports and shared IPv6', 'Monthly traffic quotas by plan'] }, { title: 'LXC control', items: ['Full root and SSH access', 'Ubuntu, Debian, Alpine, Enterprise Linux, openSUSE and other current LXD images', 'Start, stop, restart, freeze, reinstall and delete controls', 'Snapshots and resource metrics', 'Fast container provisioning', 'Monthly renewals and prorated upgrades'] }, { title: 'Open-source apps', items: ['Optional app installed at deployment: WordPress, Nextcloud, n8n, Supabase, Uptime Kuma, Classeur and more', 'Publisher, estimated disk space and plan fit shown before you install', 'Free KmerHosting subdomain with HTTPS for each app', 'Free KmerHosting subdomain with HTTPS for any port', 'Install, open and uninstall apps from the dashboard'] }],
  },
  {
    slug: 'free-vps', name: 'Free VPS',
    pricingCategory: 'Hosting',
    shortDescription: 'A free LXC VPS with root access, 1 vCPU, 256 MB RAM and 3 GB disk.',
    description: 'The free plan of VPS Hosting (LXC): a small Linux server with root access, 1 vCPU, 256 MB RAM, 3 GB disk and 3 GB of monthly traffic. It stays free while you’re active: renew it for free from the dashboard each month.',
    benefits: ['LXC virtualization with root access', '1 vCPU, 256 MB RAM and 3 GB disk', 'Free while you’re active'],
    audience: 'Developers and learners who want a small Linux server to try ideas, run a bot or practise.',
    externalUrl: 'https://lxc.kmerhosting.com/dashboard/free-vps',
    pricing: [freeVpsPricing],
    featureGroups: [{ title: 'Included', items: ['1 vCPU', '256 MB RAM', '3 GB disk', '3 GB traffic per month', '200 Mbit/s network port', 'Root access', 'No snapshots'] }, { title: 'Good to know', items: ['One Free VPS per KmerHosting account', 'Request-based: share https://kmerhosting.com/services/lxc-vps-hosting with the text “Get your own VPS with full root access from $1 per month at KmerHosting.” in three different groups or social posts, then upload a screenshot of each share', 'Enter your country (required)', 'Screenshots are only used to check your request and are deleted once they have been reviewed. Review usually takes between 5 minutes and 1 hour, depending on how many requests are ahead; then our team creates your VPS', 'Choose your server: host77 (recommended) or host173', 'No payment, credit card or KmerHosting credit needed', 'Free while you’re active: renew it for free from the dashboard in the last 7 days of each month', 'If it is not renewed, the server stops and is deleted 7 days later', 'Upgrade to a paid VPS Hosting (LXC) plan anytime from the dashboard and keep your server'] }],
  },
  {
    slug: 'kvm-vps-hosting', name: 'VPS Hosting (KVM)',
    pricingCategory: 'Hosting',
    shortDescription: 'Fully isolated KVM virtual machines with dedicated resources are currently out of stock.',
    description: 'KmerHosting VPS Hosting (KVM) provides isolated virtual machines, dedicated resources and flexible Linux deployments. Capacity is currently out of stock.',
    benefits: ['Full virtual machine isolation', 'Dedicated vCPU, memory and storage options', 'Root access and Linux deployment flexibility'],
    audience: 'Developers and businesses preparing workloads that require full virtual machine isolation.',
    status: 'out-of-stock',
    serviceNote: 'VPS support is limited to the server services expressly included in the applicable plan. Managed support, where included, does not mean KmerHosting operates the VPS as a remote workstation or executes arbitrary customer-provided commands, scripts, binaries, containers or unsupported third-party software. Common third-party software assistance may be provided on a best-effort basis when reasonably supportable and low risk. See the Support page for the full scope.',
    featureGroups: [{ title: 'KVM infrastructure', items: ['Full virtual machine isolation', 'Dedicated vCPU and memory allocations', 'SSD and NVMe storage options', 'Root access', 'Linux operating system support'] }, { title: 'Launch preparation', items: ['Flexible resource configurations', 'Migration planning', 'Networking and access guidance', 'Monitoring and support options'] }],
  },
  {
    slug: 'shared-hosting-directadmin', name: 'DirectAdmin Shared Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'DirectAdmin hosting with NVMe storage, LiteSpeed, free SSL, backups and developer runtimes.',
    description: 'Launch websites within your plan limits using DirectAdmin, NVMe SSD storage, LiteSpeed, free SSL, backups and PHP, Node.js or Python.',
    benefits: ['DirectAdmin with LiteSpeed and Softaculous', 'One free first-year .com, .org, .pro or .net domain on annual paid plans', 'Central Dashboard ordering and management'],
    audience: 'Individuals, agencies and businesses hosting websites without managing a VPS.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [directAdminSharedPricing],
    featureGroups: [{ title: 'Website hosting', items: ['Account setup after payment and automated checks', 'Free assisted migration for eligible accounts', 'DirectAdmin Control Panel', 'Website limits shown per plan', 'Inode limits shown per plan', 'NVMe SSD storage by plan', 'Monthly bandwidth limits shown per plan', 'Softaculous one-click installation', 'LiteSpeed Enterprise', 'FTP and file management'] }, { title: 'Security and development', items: ['Free SSL certificates', 'Imunify360 security protection', 'Weekly or daily JetBackup backups, depending on plan', 'Multiple PHP version selector', 'Node.js and Python access', 'MySQL and MariaDB databases', 'Email accounts and webmail with finite plan quotas', 'No introductory renewal price hike'] }],
  },
  {
    slug: 'shared-hosting-cpanel', name: 'cPanel Shared Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'cPanel hosting with NVMe storage, LiteSpeed, free SSL, backups and developer runtimes.',
    description: 'Host websites within your plan limits using cPanel, NVMe SSD storage, LiteSpeed, free SSL, backups and PHP, Node.js or Python.',
    benefits: ['cPanel with LiteSpeed and Softaculous', 'One free first-year .com, .org, .pro or .net domain on annual paid plans', 'Central Dashboard ordering and management'],
    audience: 'Website owners, businesses and agencies that prefer the cPanel control panel.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [cpanelSharedPricing],
    featureGroups: [{ title: 'Website hosting', items: ['Account setup after payment and automated checks', 'Free assisted migration for eligible accounts', 'cPanel control panel', 'Website limits shown per plan', 'Inode limits shown per plan', 'NVMe SSD storage by plan', 'Monthly bandwidth limits shown per plan', 'Softaculous one-click installation', 'LiteSpeed Enterprise', 'File Manager and FTP access'] }, { title: 'Security and development', items: ['Free SSL certificates', 'Imunify360 security protection', 'Weekly or daily JetBackup backups, depending on plan', 'Multiple PHP version selector', 'Node.js and Python access', 'MySQL databases', 'Email accounts and webmail with finite plan quotas', 'No introductory renewal price hike'] }],
  },
  {
    slug: 'free-hosting', name: 'Free Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'Free DirectAdmin hosting with a 50 MB starter quota.',
    description: 'Start one small website for free with DirectAdmin, a KmerHosting subdomain, two professional email accounts, 50 MB of storage and 500 MB of monthly traffic. It stays free while you’re active.',
    benefits: ['DirectAdmin control panel', '50 MB storage and 500 MB monthly traffic', 'Free while you’re active'],
    audience: 'People launching a small personal website or learning project.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [freeHostingPricing],
    featureGroups: [{ title: 'Included', items: ['50 MB storage', '500 MB monthly traffic', '1 website', '1 domain or subdomain', '2 professional email accounts', '1 MySQL database', '2 FTP accounts'] }, { title: 'Good to know', items: ['One Free Hosting service per KmerHosting account', 'No payment, credit card or KmerHosting credit needed', 'Free while you’re active: open the control panel from KmerHosting at least once every 20 days', 'Upgrade anytime to a paid plan of the same control panel, right from the dashboard, and keep your site'] }],
  },
  {
    slug: 'php-hosting', name: 'PHP Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'PHP-focused shared hosting with DirectAdmin or cPanel, PHP version selection, databases and application tooling.',
    description: 'Run PHP websites and applications on plans built around the PHP toolchain, with DirectAdmin or cPanel options, selectable PHP versions, databases and application controls.',
    benefits: ['PHP-focused plans on DirectAdmin and cPanel', 'Selectable PHP versions and phpMyAdmin', 'Storage, mail, database and FTP limits shown per plan'],
    audience: 'Website owners and developers running PHP applications that need a focused shared hosting plan.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [directAdminPhpPricing, cpanelPhpPricing],
    featureGroups: [{ title: 'PHP application tooling', items: ['Multiple PHP Selector', 'phpMyAdmin database management', 'Softaculous App Installer', 'CloudLinux account isolation', 'LiteSpeed Enterprise on DirectAdmin plans', 'Git Version Control and Web Terminal on applicable cPanel plans'] }, { title: 'Platform controls', items: ['Storage, email, database and FTP limits by plan', 'DNS management and SSL certificate controls', 'File Manager and FTP access', 'Resource-limit protection and monitoring', 'Live availability confirmed in the Customer Dashboard'] }],
  },
  {
    slug: 'wordpress-hosting', name: 'WordPress Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'WordPress-focused shared hosting with preinstallation, installer tooling and DirectAdmin or cPanel options.',
    description: 'Launch WordPress on shared hosting plans with WordPress preinstalled, a WordPress installer, PHP controls and the storage and database capacity shown for each tier.',
    benefits: ['WordPress preinstalled on every plan', 'Softaculous WordPress installer and PHP controls', 'DirectAdmin and cPanel plan families'],
    audience: 'Creators, businesses and agencies building WordPress websites, stores and content portfolios.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [directAdminWordPressPricing, cpanelWordPressPricing],
    featureGroups: [{ title: 'WordPress foundation', items: ['WordPress preinstalled', 'Softaculous WordPress installer', 'Multiple PHP Selector', 'phpMyAdmin database management', 'SSL certificate controls and DNS management', 'CloudLinux account isolation'] }, { title: 'Choose your panel', items: ['DirectAdmin plans with LiteSpeed Enterprise', 'cPanel plans with AutoSSL and resource monitoring', 'Jailed SSH, Web Terminal and Git Version Control on applicable higher cPanel tiers', 'Storage, mail, database and FTP limits shown per plan', 'Live availability confirmed in the Customer Dashboard'] }],
  },
  {
    slug: 'nodejs-hosting', name: 'Node.js Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'cPanel Node.js hosting with npm, CloudLinux Node.js Selector, SSH, Git and explicit app limits.',
    description: 'Deploy Node.js applications on cPanel shared hosting with npm access, the CloudLinux Node.js Selector, Jailed SSH, Web Terminal and Git Version Control.',
    benefits: ['npm and CloudLinux Node.js Selector', 'Ten to fifty Node.js apps by plan', 'SSH, Web Terminal and Git Version Control'],
    audience: 'Developers deploying Node.js applications without managing a VPS.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [nodejsCpanelPricing],
    featureGroups: [{ title: 'Node.js workflow', items: ['npm access', 'CloudLinux Node.js Selector', 'Ten to fifty Node.js apps by plan', 'Jailed SSH access', 'Web Terminal', 'Git Version Control'] }, { title: 'Shared hosting controls', items: ['File Manager and AutoSSL', 'CloudLinux isolation and Imunify360 security', 'JetBackup 5 and resource usage monitoring', 'cPanel API access', 'Storage, mail, database and FTP limits shown per plan', 'Live availability confirmed in the Customer Dashboard'] }],
  },
  {
    slug: 'python-hosting', name: 'Python Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'cPanel Python hosting with Python CLI, pip, CloudLinux Python Selector, SSH and Git.',
    description: 'Deploy Python applications on cPanel shared hosting with Python CLI, pip access, the CloudLinux Python Selector and the development controls needed for supported applications.',
    benefits: ['Python CLI, pip and CloudLinux Python Selector', 'Ten to fifty Python apps by plan', 'SSH, Web Terminal and Git Version Control'],
    audience: 'Developers deploying Python applications without managing a VPS.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [pythonCpanelPricing],
    featureGroups: [{ title: 'Python workflow', items: ['Python CLI', 'pip access', 'CloudLinux Python Selector', 'Ten to fifty Python apps by plan', 'Jailed SSH access', 'Web Terminal and Git Version Control'] }, { title: 'Shared hosting controls', items: ['File Manager and AutoSSL', 'CloudLinux isolation and Imunify360 security', 'JetBackup 5 and resource usage monitoring', 'cPanel API access', 'Storage, mail, database and FTP limits shown per plan', 'Live availability confirmed in the Customer Dashboard'] }],
  },
  {
    slug: 'laravel-hosting', name: 'Laravel Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'cPanel Laravel hosting with Laravel preinstalled, Composer CLI, PHP selection, SSH, Git and cron jobs.',
    description: 'Run Laravel applications on cPanel shared hosting with Laravel preinstalled, Composer CLI access, selectable PHP versions, SSH, Git controls and cron jobs.',
    benefits: ['Laravel preinstalled with Composer CLI access', 'PHP Selector, SSH, Web Terminal and Git', 'Cron jobs and capacity tiers for growing applications'],
    audience: 'Teams and developers deploying Laravel applications on a managed shared hosting platform.',
    externalUrl: 'https://dash.kmerhosting.com/shared-hosting/',
    pricing: [laravelCpanelPricing],
    featureGroups: [{ title: 'Laravel workflow', items: ['Laravel preinstalled', 'Composer CLI access', 'Multiple PHP Selector', 'Jailed SSH access', 'Web Terminal and Git Version Control', 'Cron jobs'] }, { title: 'Shared hosting controls', items: ['File Manager and AutoSSL', 'CloudLinux isolation and Imunify360 security', 'JetBackup 5 and resource usage monitoring', 'cPanel API access', 'Storage, mail, database and FTP limits shown per plan', 'Live availability confirmed in the Customer Dashboard'] }],
  },
  {
    slug: 'reseller-hosting-directadmin', name: 'DirectAdmin Reseller Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'Start your own white-label hosting business with DirectAdmin.',
    description: 'Start your own hosting business with a white-label DirectAdmin reseller account. Choose Launch, Scale, Pro, Agency or Unlimited, create customer accounts up to your plan limit and grow at your pace.',
    benefits: ['White-label DirectAdmin reseller controls with 15, 30, 80, 100 or unlimited accounts', '10–250 GB NVMe storage and 100 GB, 250 GB, 1 TB, 2 TB or unlimited monthly bandwidth', 'Node.js and Python Selectors, jailed SSH and DirectAdmin REST API access', 'Annual free domain and private nameservers on eligible plans'],
    audience: 'Agencies, freelancers and hosting providers selling or managing hosting for clients.',
    status: 'available',
    externalUrl: 'https://dash.kmerhosting.com/reseller-hosting/',
    pricing: [directAdminResellerPricing],
    featureGroups: [{ title: 'Reseller controls', items: ['Create and manage 15, 30, 80, 100 or unlimited DirectAdmin customer accounts, depending on the plan', 'Build reusable hosting packages', 'NVMe storage: 10 GB Launch, 25 GB Scale, 80 GB Pro, 150 GB Agency and 250 GB Unlimited', 'Monthly bandwidth: 100 GB Launch, 250 GB Scale, 1 TB Pro, 2 TB Agency and unlimited on Unlimited', 'Full panel customization and white labeling', 'Private nameservers on Pro, Agency and Unlimited', 'Node.js Selector and Python Selector', 'Jailed SSH access and DirectAdmin REST API access', 'Overselling enabled', 'Unlimited inodes, websites and databases'] }, { title: 'Included platform features', items: ['LiteSpeed Enterprise', 'Softaculous with 400+ applications', 'Unlimited free SSL certificates', 'Imunify360 real-time protection', 'Weekly JetBackup backups on Launch and Scale; daily on Pro, Agency and Unlimited', 'Multiple PHP Selector and Premium Site Builder', 'One free first-year .com registration on annual Launch and Scale; .com, .net or .org on annual Pro, Agency and Unlimited', 'Free SSL certificates on every plan'] }],
  },
  {
    slug: 'bare-metal-server', name: 'Bare Metal Servers',
    pricingCategory: 'Hosting',
    shortDescription: 'Dedicated physical servers with full hardware isolation are coming soon.',
    description: 'KmerHosting bare metal servers with dedicated hardware, full isolation and custom resource configurations are coming soon.',
    benefits: ['Dedicated CPU, memory and storage', 'Full hardware isolation and root access', 'Provisioning and migration guidance'],
    audience: 'Businesses and engineering teams running high-performance, database, virtualization, AI or media workloads.',
    status: 'coming-soon',
    featureGroups: [{ title: 'Dedicated infrastructure', items: ['Physical server resources reserved for your workload', 'Dedicated CPU, RAM and storage configuration', 'Full root access and Linux deployment support', 'Custom operating system and virtualization guidance'] }, { title: 'Built for demanding workloads', items: ['High-performance applications and databases', 'AI, media and compute-intensive workloads', 'Migration and provisioning assistance', 'Monitoring and support options for your deployment'] }],
  },
  {
    slug: 'database-hosting', name: 'Database Hosting',
    pricingCategory: 'Hosting',
    shortDescription: 'Your own PostgreSQL, MariaDB (MySQL), MongoDB, Redis or SQLite server from $3 per month.',
    description: 'Get a dedicated database server in a few minutes: PostgreSQL, MariaDB (MySQL compatible), MongoDB, Redis or SQLite with libSQL. Each database runs in its own isolated container with TLS connections, an IP allowlist and daily backups.',
    benefits: ['PostgreSQL, MariaDB (MySQL compatible), MongoDB, Redis and SQLite (libSQL)', 'One isolated container per database, with its own RAM and NVMe storage', 'TLS connections at db.kmerhosting.com and an IP allowlist', '7 daily backups kept, plus backups on demand and one-click restore'],
    audience: 'Developers and businesses running web apps, APIs, bots and data-driven services.',
    status: 'available',
    externalUrl: 'https://lxc.kmerhosting.com/dashboard/databases/new',
    pricing: [databasePricing],
    featureGroups: [{ title: 'Choose your engine', items: ['PostgreSQL 18 or 19 for relational applications and APIs', 'MariaDB 11.8, compatible with MySQL clients, WordPress and Laravel', 'MongoDB 8.0 for document data (Standard plan and above)', 'Redis 7 for caches, queues and sessions, saved to disk', 'SQLite over HTTPS with the libSQL server, for edge and serverless apps'] }, { title: 'Built for application data', items: ['Dedicated RAM, vCPU and NVMe storage per database', 'Encrypted TLS connections, plain connections refused', 'IP allowlist to choose who can connect', '7 daily backups kept, 3 manual backups and restore', 'Start, stop, restart, password reset and plan upgrades from your dashboard', 'Paid from your KmerHosting account credit, in USD'] }],
  },
  {
    slug: 'ssl-certificates', name: 'SSL Certificates',
    pricingCategory: 'Hosting',
    shortDescription: 'Free SSL certificates included with every hosting plan and VPS, issued and renewed automatically.',
    description: 'Every KmerHosting hosting plan and VPS includes free SSL: AutoSSL in cPanel and DirectAdmin, and Let’s Encrypt on VPS Hosting (LXC), renewed automatically. Follow every certificate from your dashboard.',
    benefits: ['HTTPS protection for websites and APIs', 'Improved customer trust', 'Certificate setup and renewal guidance'],
    audience: 'Any website or application that handles visitors, accounts or customer information.',
    // Included with hosting and VPS at no extra cost (dash: SSL certificates view), not sold apart.
    status: 'available',
    externalUrl: 'https://dash.kmerhosting.com/?view=ssl-certificates',
    serviceNote: 'Hosting subscriptions already include a complimentary Let’s Encrypt SSL certificate, subject to activation and domain-validation requirements. A separate SSL purchase is therefore not required for standard websites hosted with KmerHosting.',
    featureGroups: [{ title: 'Certificate options', items: ['Managed SSL for eligible KmerHosting services', 'Single-domain DV certificates', 'Free AutoSSL on cPanel and DirectAdmin hosting', 'Free Let’s Encrypt certificates on VPS Hosting (LXC), renewed automatically'] }, { title: 'Easy deployment', items: ['HTTPS installation guidance', 'Renewal planning', 'Support for websites and APIs', 'Clear coverage for each certificate'] }],
  },
]


export function findCatalogItem(slug: string) {
  return services.find((item) => item.slug === slug)
}
