import type { PricingGroup, PricingPlan } from '@/lib/catalog'

// Where a price card leads: the order form of the matching product, already set to the plan
// (and billing term when one is chosen), so the visitor only has to review and pay. The
// dashboard keeps the address through sign-in. Plan codes are the live catalog's codes.

const DASH = 'https://dash.kmerhosting.com'
const LXC = 'https://lxc.kmerhosting.com'

const hostingPlanCodes: Record<string, string> = {
  'DA Starter': 'da-starter', 'DA Growth': 'da-growth', 'DA Pro': 'da-pro', 'DA Business': 'da-business',
  'cPanel Starter': 'cp-starter', 'cPanel Growth': 'cp-growth', 'cPanel Pro': 'cp-pro', 'cPanel Business': 'cp-business',
  'PHP Starter': 'php-starter', 'PHP Growth': 'php-growth', 'PHP Pro': 'php-pro', 'PHP Business': 'php-business',
  'cPanel PHP Starter': 'cp-php-starter', 'cPanel PHP Growth': 'cp-php-growth', 'cPanel PHP Pro': 'cp-php-pro', 'cPanel PHP Business': 'cp-php-business',
  'WordPress Starter': 'wordpress-da-starter', 'WordPress Growth': 'wordpress-da-growth', 'WordPress Pro': 'wordpress-da-pro', 'WordPress Business': 'wordpress-da-business',
  'cPanel WordPress Starter': 'wordpress-cp-starter', 'cPanel WordPress Growth': 'wordpress-cp-growth', 'cPanel WordPress Pro': 'wordpress-cp-pro', 'cPanel WordPress Business': 'wordpress-cp-business',
  'cPanel Node.js Starter': 'nodejs-cp-starter', 'cPanel Node.js Growth': 'nodejs-cp-growth', 'cPanel Node.js Pro': 'nodejs-cp-pro', 'cPanel Node.js Business': 'nodejs-cp-business',
  'cPanel Python Starter': 'python-cp-starter', 'cPanel Python Growth': 'python-cp-growth', 'cPanel Python Pro': 'python-cp-pro', 'cPanel Python Business': 'python-cp-business',
  'cPanel Laravel Starter': 'laravel-cp-starter', 'cPanel Laravel Growth': 'laravel-cp-growth', 'cPanel Laravel Pro': 'laravel-cp-pro', 'cPanel Laravel Business': 'laravel-cp-business',
  'Free Hosting DirectAdmin': 'free-da',
}

const resellerPlanCodes: Record<string, string> = {
  Launch: 'da-reseller-launch', Scale: 'da-reseller-scale', Pro: 'da-reseller-pro', Agency: 'da-reseller-agency', Unlimited: 'da-reseller-unlimited',
}

const emailPlanIds: Record<string, string> = {
  'Mail Starter': 'starter', 'Mail Plus': 'plus', 'Mail Pro': 'pro', 'Mail Enterprise': 'enterprise',
}

const lxcPlanCodes: Record<string, string> = {
  'Tiny 512': 't512', 'Tiny 1G': 't1g', 'Tiny 2G': 't2g', 'Tiny 4G': 't4g', 'Tiny 8G': 't8g', 'Tiny 12G': 't12g', 'Tiny 16G': 't16g',
}

export type OrderLink = { href: string; external: boolean }

/** Order address for one price card, or null when the card has no direct order form. */
export function orderLink(serviceSlug: string, group: PricingGroup, plan: PricingPlan, months?: number): OrderLink | null {
  if (serviceSlug === 'domain-registration') {
    // An extension card opens the search on the website with that extension chosen.
    return { href: `/services/domain-registration?tld=${encodeURIComponent(plan.name)}`, external: false }
  }
  if (serviceSlug === 'lxc-vps-hosting') {
    const code = lxcPlanCodes[plan.name]
    return code ? { href: `${LXC}/deploy?plan=${code}`, external: true } : null
  }
  if (serviceSlug === 'email-hosting') {
    const id = emailPlanIds[plan.name]
    return id ? { href: `${DASH}/email-hosting/?plan=${id}&term=${months ?? 12}`, external: true } : null
  }
  if (serviceSlug === 'reseller-hosting-directadmin') {
    const code = resellerPlanCodes[plan.name]
    return code ? { href: `${DASH}/reseller-hosting/?plan=${code}`, external: true } : null
  }
  const code = hostingPlanCodes[plan.name]
  if (code && group.externalUrl?.includes('/shared-hosting/')) {
    return { href: `${DASH}/shared-hosting/?plan=${code}&months=${months ?? 1}&support=unmanaged`, external: true }
  }
  return null
}
