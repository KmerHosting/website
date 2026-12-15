// Catalog consistency checks (copy of the Next.js scripts/audit-catalog.ts, paths under src/).
import { readFile } from 'node:fs/promises'
import { services } from '../src/lib/catalog'
import { getCatalogDisplayItem } from '../src/lib/catalog-display'

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message)
}

const expectedComingSoonServices = new Set([
  'bare-metal-server',
])

for (const item of services) {
  if (item.pricing) {
    assert(item.pricingCategory, item.slug + ' has pricing but no pricing category')
  }
}

for (const slug of expectedComingSoonServices) {
  const item = services.find((candidate) => candidate.slug === slug)
  assert(item?.status === 'coming-soon', slug + ' must be explicitly marked coming soon')
}


assert(services.find((item) => item.slug === 'ssl-certificates')?.status === 'available', 'SSL Certificates are included with hosting and VPS: never coming soon')
assert(services.find((item) => item.slug === 'kvm-vps-hosting')?.status === 'out-of-stock', 'VPS Hosting (KVM) must remain out of stock')
assert(!await readFile('src/lib/catalog-availability.ts', 'utf8').then((source) => source.includes('comingSoonSlugs')), 'Availability must not maintain a second hard-coded status list')
const email = services.find((item) => item.slug === 'email-hosting')
if (!email) throw new Error('Email Hosting must exist in the catalog')
const normalizedEmail = getCatalogDisplayItem(email)
const normalizedAgain = getCatalogDisplayItem(normalizedEmail)
assert(normalizedAgain.featureGroups.filter((group) => group.title === 'Plan limits & mail policy').length === 1, 'Email policy group must be rendered once after repeated normalization')
assert(await readFile('src/lib/catalog-display.ts', 'utf8').then((source) => source.includes("item.featureGroups.some(({ title }) => title === 'Plan limits & mail policy')")), 'Email display normalization must be idempotent')

console.log('Catalog checks passed: ' + services.length + ' services.')
