// Top-level service pages, one per product family, so each can rank under its plain name at the
// first path level (for example /vps-hosting). A family with a single catalog entry shows that
// entry's full page; a family with several entries lists them and links to each one.

export type ServiceLanding = {
  path: string
  name: string
  slugs: readonly string[]
}

export const serviceLandings: readonly ServiceLanding[] = [
  { path: 'vps-hosting', name: 'VPS Hosting', slugs: ['lxc-vps-hosting', 'free-vps', 'kvm-vps-hosting'] },
  { path: 'domain-registration', name: 'Domain Registration', slugs: ['domain-registration'] },
  { path: 'email-hosting', name: 'Email Hosting', slugs: ['email-hosting'] },
  {
    path: 'shared-hosting',
    name: 'Shared Hosting',
    slugs: [
      'shared-hosting-directadmin',
      'shared-hosting-cpanel',
      'free-hosting',
      'php-hosting',
      'wordpress-hosting',
      'nodejs-hosting',
      'python-hosting',
      'laravel-hosting',
    ],
  },
  { path: 'reseller-hosting', name: 'Reseller Hosting', slugs: ['reseller-hosting-directadmin'] },
]

export function findServiceLanding(path: string) {
  return serviceLandings.find((landing) => landing.path === path)
}

/** The landing that is the canonical address of a single-entry catalog page, if there is one. */
export function canonicalLandingFor(slug: string) {
  return serviceLandings.find((landing) => landing.slugs.length === 1 && landing.slugs[0] === slug)
}

/** The address internal links use for a catalog entry: its canonical one, without language. */
export function servicePath(slug: string) {
  const landing = canonicalLandingFor(slug)
  return landing ? `/${landing.path}` : `/services/${slug}`
}
