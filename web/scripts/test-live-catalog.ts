// Unit test of the live price overlay (copy of the Next.js scripts/test-live-catalog.ts). No network.
import { services } from '../src/lib/catalog'
import { applyLivePayload } from '../src/lib/live-catalog'

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message)
}
const plan = (slug: string, name: string) => services.find((s) => s.slug === slug)!.pricing!.flatMap((g) => g.plans).find((p) => p.name === name)!

const payload = {
  currency: 'USD',
  sharedHosting: [
    { code: 'free-da', name: 'Free Hosting DirectAdmin', monthly_price_micros: 0, open: false },
    { code: 'da-starter', name: 'DA Starter', monthly_price_micros: 3_490_000, open: true },
    { code: 'da-growth', name: 'DA Growth', monthly_price_micros: 0 },
    { code: 'da-pro', name: 'DA Pro', monthly_price_micros: 'x' },
    { code: 'da-reseller-launch', name: 'DAResellerLaunch', monthly_price_micros: 5_500_000 },
  ],
  emailHosting: { plans: [{ id: 'starter', monthly_price: 2.5 }, { id: 'plus', monthly_price: Number.NaN }] },
  lxc: [{ code: 'free', price: 0, open: false }, { code: 't512', price: 1.99, open: true }, { code: 't1g', price: -1 }],
}
const out = applyLivePayload(services, payload)
const get = (slug: string, name: string) => out.find((s) => s.slug === slug)!.pricing!.flatMap((g) => g.plans).find((p) => p.name === name)!

assert(get('shared-hosting-directadmin', 'DA Starter').price === '$3.49', 'valid shared price must override')
assert(get('shared-hosting-directadmin', 'DA Growth').price === plan('shared-hosting-directadmin', 'DA Growth').price, 'zero must not override')
assert(get('shared-hosting-directadmin', 'DA Pro').price === plan('shared-hosting-directadmin', 'DA Pro').price, 'non-number must not override')
assert(get('reseller-hosting-directadmin', 'Launch').priceValue === 5.5, 'reseller price must override')
assert(get('email-hosting', 'Mail Starter').price === '$2.50', 'email price must override')
assert(get('email-hosting', 'Mail Plus').price === plan('email-hosting', 'Mail Plus').price, 'NaN must not override')
assert(get('lxc-vps-hosting', 'Tiny 512').price === '$1.99', 'lxc price must override')
assert(get('lxc-vps-hosting', 'Tiny 1G').price === plan('lxc-vps-hosting', 'Tiny 1G').price, 'negative must not override')
assert(out.find((s) => s.slug === 'free-hosting')!.status === 'out-of-stock', 'closed free hosting must be out of stock')
assert(out.find((s) => s.slug === 'free-vps')!.status === 'out-of-stock', 'closed free vps must be out of stock')
assert(get('free-vps', 'Free VPS').price === '$0.00', 'free vps price must stay')
const openVps = applyLivePayload(services, { ...payload, lxc: [{ code: 'free', price: 0, open: true }] })
assert(openVps.find((s) => s.slug === 'free-vps')!.status === undefined, 'open free vps must stay available')
const noFlag = applyLivePayload(services, { ...payload, lxc: [{ code: 'free', price: 0 }] })
assert(noFlag.find((s) => s.slug === 'free-vps')!.status === undefined, 'missing flag must keep free vps available')
assert(get('free-hosting', 'Free Hosting DirectAdmin').price === '$0.00', 'free plan price must stay')
assert(plan('shared-hosting-directadmin', 'DA Starter').price === '$2.99', 'base catalog must not be mutated')

for (const bad of [null, undefined, 'x', 42, [], {}, { currency: 'EUR' }, { currency: 'USD', sharedHosting: 'x', emailHosting: 5, lxc: {} }]) {
  assert(applyLivePayload(services, bad).every((s, i) => JSON.stringify(s) === JSON.stringify(services[i]) || bad === undefined), 'bad payload must leave catalog unchanged')
}
console.log('Live catalog tests passed.')
