import type { CatalogItem } from '@/lib/catalog'

const sharedCatalogNote = 'Public plan snapshot. The Customer Dashboard live catalog is authoritative for availability, selectable billing terms and the final order total.'

const sharedHostingSlugs = new Set([
  'shared-hosting-directadmin',
  'shared-hosting-cpanel',
  'php-hosting',
  'wordpress-hosting',
  'nodejs-hosting',
  'python-hosting',
  'laravel-hosting',
])

const directAdminSharedFeatureGroups: CatalogItem['featureGroups'] = [
  {
    title: 'Hosting & performance',
    items: [
      'DirectAdmin control panel',
      'CloudLinux OS with account-level resource isolation',
      'LiteSpeed Enterprise for high-performance web delivery',
      'NVMe SSD storage by plan',
      'Website limits shown per plan',
      'Monthly bandwidth limits shown per plan',
      'Inode limits shown per plan',
    ],
  },
  {
    title: 'Developer & database access',
    items: [
      'Multiple PHP version selector',
      'Node.js and Python access',
      'Jailed SSH access',
      'phpMyAdmin database management',
      'REST API access',
      'MySQL and MariaDB databases',
    ],
  },
  {
    title: 'Site management & security',
    items: [
      'Premium site builder',
      'Softaculous one-click installer',
      'File Manager and FTP access',
      'Free SSL certificates',
      'Imunify360 security protection',
      'Weekly or daily JetBackup backups, depending on plan',
      'Email accounts and webmail with plan quotas',
      'Free assisted migration for eligible accounts',
      'Instant account setup after payment and automated checks',
      'No introductory renewal price hike',
    ],
  },
]

const cpanelSharedFeatureGroups: CatalogItem['featureGroups'] = [
  {
    title: 'Hosting & performance',
    items: [
      'cPanel control panel',
      'CloudLinux OS with account-level resource isolation',
      'NVMe SSD storage by plan',
      'Website limits shown per plan',
      'Monthly bandwidth limits shown per plan',
      'Resource usage monitoring',
    ],
  },
  {
    title: 'Developer & database access',
    items: [
      'Multiple PHP version selector',
      'Node.js and Python access',
      'Jailed SSH access',
      'Web Terminal',
      'Git Version Control',
      'phpMyAdmin database management',
      'cPanel API access',
      'MySQL databases with remote database access',
    ],
  },
  {
    title: 'Site management & security',
    items: [
      'Sitejet Builder',
      'Softaculous one-click installer',
      'File Manager and FTP access',
      'AutoSSL and SSL/TLS management',
      'Imunify360 security protection',
      'JetBackup 5 backups',
      'Email accounts and webmail with plan quotas',
      'Free assisted migration for eligible accounts',
      'Instant account setup after payment and automated checks',
      'No introductory renewal price hike',
    ],
  },
]

function withSharedPricingNote(item: CatalogItem): CatalogItem['pricing'] {
  return item.pricing?.map((group) => ({ ...group, note: sharedCatalogNote }))
}

function emailPricing(item: CatalogItem): CatalogItem['pricing'] {
  return item.pricing?.map((group) => ({
    ...group,
    note: 'Mailbox, domain and storage limits are enforced by plan. Mail Enterprise has no mailbox-count or managed-domain-count cap, but storage remains metered and outbound delivery remains subject to anti-abuse and deliverability controls.',
    plans: group.plans.map((plan) => {
      if (plan.name !== 'Mail Enterprise') return plan
      return {
        ...plan,
        description: 'High-capacity email hosting with uncapped mailbox and managed-domain counts, metered storage and normal mail-abuse controls.',
        features: [
          'No mailbox-count cap',
          '10 GB storage per mailbox',
          'No managed-domain-count cap',
          '$0.005 per additional GB per month',
          'Roundcube, IMAP and SMTP',
          'Anti-abuse and deliverability controls still apply',
        ],
        previewFeatures: [
          'No mailbox-count cap',
          '10 GB storage per mailbox',
          '$0.005 per additional GB per month',
        ],
      }
    }),
  }))
}

export function getCatalogDisplayItem(item: CatalogItem): CatalogItem {
  if (item.slug === 'shared-hosting-directadmin') {
    return {
      ...item,
      featureGroups: directAdminSharedFeatureGroups,
      pricing: withSharedPricingNote(item),
    }
  }

  if (item.slug === 'shared-hosting-cpanel') {
    return {
      ...item,
      shortDescription: 'cPanel hosting with NVMe storage, AutoSSL, backups and developer runtimes.',
      description: 'Host websites within your plan limits using cPanel, NVMe SSD storage, AutoSSL, backups and PHP, Node.js or Python.',
      benefits: [
        'cPanel with Softaculous and AutoSSL',
        'Finite email and database quotas by plan',
        'Imunify360 security and JetBackup 5',
      ],
      featureGroups: cpanelSharedFeatureGroups,
      pricing: withSharedPricingNote(item),
    }
  }

  if (item.slug === 'email-hosting') {
    return {
      ...item,
      shortDescription: 'Professional email hosting with explicit mailbox, domain and storage limits by plan.',
      description: 'Professional email hosting with Roundcube, IMAP/SMTP, filtering, backups and plan-enforced mailbox, domain and storage limits.',
      benefits: [
        'Explicit mailbox and managed-domain limits by plan',
        'Per-mailbox storage quotas with metered Enterprise overage',
        'Roundcube, IMAP/SMTP, filtering and mail security controls',
      ],
      featureGroups: item.featureGroups.some(({ title }) => title === 'Plan limits & mail policy')
        ? item.featureGroups
        : [
            ...item.featureGroups,
            {
              title: 'Plan limits & mail policy',
              items: [
                'Mail Starter: 10 mailboxes, 100 MB per mailbox, 5 managed domains',
                'Mail Plus: 30 mailboxes, 1 GB per mailbox, 15 managed domains',
                'Mail Pro: 200 mailboxes, 5 GB per mailbox, 100 managed domains',
                'Mail Enterprise: no mailbox-count cap, 10 GB per mailbox, no managed-domain-count cap',
                'Extra storage on every plan: 30 GB per mailbox for $1.00/month, up to 300 GB',
                'Outbound sending remains subject to anti-abuse, security and deliverability controls regardless of plan size',
              ],
            },
          ],
      pricing: emailPricing(item),
    }
  }

  if (sharedHostingSlugs.has(item.slug)) {
    return {
      ...item,
      pricing: withSharedPricingNote(item),
    }
  }

  return item
}
