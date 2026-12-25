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
  domains: [{ tld: '.net', registration: 19, renewal: 25.5, transfer: 0 }, { tld: '.abc', registration: 5, renewal: 5, transfer: 5 }],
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

// Live price keys and the map the Rust server serves (server/src/live.rs builds the same keys).
import { localizeCatalogItem } from '../src/lib/catalog-i18n'
import { SUPPORTED_LOCALES as locales } from '../src/lib/locales'
import { liveKeyFor, livePriceMap, withAvailability, withLiveKeys } from '../src/lib/live-catalog'
import { changedPrice, parseLivePrices, priceChanges } from '../src/lib/live-prices'
import { lowestLivePrice } from '../src/behaviors/live-prices'

assert(liveKeyFor('lxc-vps-hosting', 'Tiny 1G') === 'lxc:t1g', 'lxc key')
assert(liveKeyFor('email-hosting', 'Mail Plus') === 'email:plus', 'email key')
assert(liveKeyFor('reseller-hosting-directadmin', 'Scale') === 'shared:da-reseller-scale', 'reseller key')
assert(liveKeyFor('shared-hosting-directadmin', 'DA Starter') === 'shared-name:DA Starter', 'shared key')
assert(liveKeyFor('domain-registration', '.net') === 'domain:.net', 'domain key')
assert(liveKeyFor('domain-registration', 'x') === undefined, 'no key for an extension without a card')
assert(liveKeyFor('ssl-certificates', 'x') === undefined, 'no key outside priced services')
const keyed = withLiveKeys(services)
const keyedPlan = keyed.find((s) => s.slug === 'lxc-vps-hosting')!.pricing![0].plans.find((p) => p.name === 'Tiny 512')!
assert(keyedPlan.liveKey === 'lxc:t512', 'withLiveKeys must set the key')
assert(plan('lxc-vps-hosting', 'Tiny 512').liveKey === undefined, 'withLiveKeys must not mutate the catalog')
// Every priced plan with a known code gets a key.
for (const item of keyed.filter((s) => ['lxc-vps-hosting', 'email-hosting', 'reseller-hosting-directadmin'].includes(s.slug))) {
  for (const p of item.pricing!.flatMap((g) => g.plans)) assert(p.liveKey, `${item.slug} ${p.name} must have a live key`)
}

const map = livePriceMap(payload)!
assert(JSON.stringify(map) === JSON.stringify({
  'domain-renewal:.net': 25.5,
  'domain:.net': 19,
  'email:starter': 2.5,
  'lxc:t512': 1.99,
  'shared-name:DA Starter': 3.49,
  'shared-name:DAResellerLaunch': 5.5,
  'shared:da-reseller-launch': 5.5,
  'shared:da-starter': 3.49,
}), `price map: ${JSON.stringify(map)}`)
assert(livePriceMap({ currency: 'EUR' }) === null, 'non-USD payload has no map')

const closed = applyLivePayload(services, withAvailability(payload, false, true))
assert(closed.find((s) => s.slug === 'free-hosting')!.status === 'out-of-stock', 'forced closed hosting')
assert(closed.find((s) => s.slug === 'free-vps')!.status === undefined, 'forced open vps')
assert(get('lxc-vps-hosting', 'Tiny 512').price === closed.find((s) => s.slug === 'lxc-vps-hosting')!.pricing![0].plans.find((p) => p.name === 'Tiny 512')!.price, 'withAvailability keeps prices')
const onlyFlags = applyLivePayload(services, withAvailability(null, true, false))
assert(onlyFlags.find((s) => s.slug === 'free-vps')!.status === 'out-of-stock', 'flags without a payload')
assert(JSON.stringify(onlyFlags.find((s) => s.slug === 'lxc-vps-hosting')) === JSON.stringify(services.find((s) => s.slug === 'lxc-vps-hosting')), 'no payload keeps static prices')

const prices = parseLivePrices({ prices: { 'lxc:t1g': 2.49, 'lxc:t512': 1, bad: -1, nan: 'x' } })!
assert(JSON.stringify(prices) === JSON.stringify({ 'lxc:t1g': 2.49, 'lxc:t512': 1 }), 'parseLivePrices keeps valid prices')
assert(parseLivePrices({ status: 'unavailable' }) === null && parseLivePrices(null) === null, 'no list')
assert(changedPrice({ liveKey: 'lxc:t512', priceValue: 1 }, prices) === null, 'same price is no change')
assert(changedPrice({ liveKey: 'lxc:t1g', priceValue: 1.99 }, prices) === 2.49, 'changed price')
assert(changedPrice({ priceValue: 1.99 }, prices) === null, 'no key is no change')
const lxcGroups = keyed.find((s) => s.slug === 'lxc-vps-hosting')!.pricing!
const changes = priceChanges(lxcGroups, prices)
assert(changes.length === 1 && changes[0].values.price === '$2.49' && changes[0].values.priceValue === 2.49 && !changes[0].values.features, `priceChanges: ${JSON.stringify(changes)}`)

assert(lowestLivePrice(JSON.stringify([['lxc:t512', 1], ['lxc:t1g', 1.99], [null, 0.5]]), { 'lxc:t512': 3 }) === 0.5, 'static plan counts')
assert(lowestLivePrice(JSON.stringify([['lxc:t512', 1], ['lxc:t1g', 1.99]]), { 'lxc:t512': 3 }) === 1.99, 'live price raises the start')
assert(lowestLivePrice('not json', {}) === null, 'bad spec')
// Domain cards: registration, renewal and transfer follow the live catalog.
assert(get('domain-registration', '.net').price === '$19.00', 'domain registration price must override')
assert(JSON.stringify(get('domain-registration', '.net').features) === JSON.stringify(['$25.50 renewal', plan('domain-registration', '.net').features[1]]), 'renewal must override, a zero transfer must not')
assert(JSON.stringify(get('domain-registration', '.com')) === JSON.stringify(plan('domain-registration', '.com')), 'a domain without live price keeps its card')
const domainItem = keyed.find((s) => s.slug === 'domain-registration')!
for (const p of domainItem.pricing![0].plans) assert(p.liveKey && p.liveFeatureKeys?.length === p.features.length, `${p.name} must have live keys`)
const moved = Object.fromEntries(domainItem.pricing![0].plans.flatMap((p) => p.liveFeatureKeys!.map((key) => [key, 77.31])))
for (const locale of locales) {
  const groups = localizeCatalogItem(domainItem, locale).pricing!
  const domainChanges = priceChanges(groups, moved)
  assert(domainChanges.length === groups[0].plans.length, `${locale}: every domain card must follow its renewal price`)
  for (const change of domainChanges) {
    assert(change.values.price === undefined, `${locale}: unchanged registration price`)
    for (const feature of change.values.features!) assert(/77[.,]31/.test(feature), `${locale}: ${feature}`)
  }
}
console.log('Live price key tests passed.')
