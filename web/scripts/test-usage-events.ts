// Runs the real browser client (src/lib/consent.ts, src/lib/usage-events.ts) on a small stand-in
// for a page, and keeps what it sends in server/tests/client-events.json. The Rust tests pass that
// file through the lists of the server, so a name only one side knows is found.
// `--write` updates the file after a deliberate change.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const file = join(import.meta.dir, '../../server/tests/client-events.json')
const problems: string[] = []
const check = (ok: unknown, text: string) => { if (!ok) problems.push(text) }

// --- A page: elements with data attributes and parents, and the events the client listens to ---

class FakeElement {
  dataset: Record<string, string> = {}
  constructor(public attributes: Record<string, string> = {}, public parent: FakeElement | null = null, public box = { top: 0, height: 0 }) {
    for (const [name, value] of Object.entries(attributes)) {
      if (name.startsWith('data-')) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())] = value
    }
  }
  hasAttribute(name: string) { return name in this.attributes }
  getBoundingClientRect() { return this.box }
  closest(selector: string): FakeElement | null {
    const names = selector.split(',').map((part) => part.trim())
    const own = names.some((name) => {
      const attribute = name.match(/^\[([a-z-]+)(?:="([^"]*)")?\]$/)
      if (!attribute) return this.attributes.tag === name
      return attribute[1] in this.attributes && (attribute[2] === undefined || this.attributes[attribute[1]] === attribute[2])
    })
    return own ? this : this.parent?.closest(selector) ?? null
  }
}

const storage = new Map<string, string>()
const sessionStorage = new Proxy({
  getItem: (name: string) => storage.get(name) ?? null,
  setItem: (name: string, value: string) => void storage.set(name, value),
  removeItem: (name: string) => void storage.delete(name),
}, { ownKeys: () => [...storage.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) })
const page = new EventTarget() as EventTarget & Record<string, unknown>
const win = new EventTarget()
const text = new FakeElement({ 'data-kh-read': '' }, new FakeElement({ 'data-kh-article': 'da-b01' }), { top: -5000, height: 5200 })
Object.assign(page, {
  visibilityState: 'visible', referrer: 'https://www.google.com/search?q=private', documentElement: { scrollHeight: 4000 },
  querySelector: (selector: string) => (selector === '[data-kh-read]' ? text : null),
})
const address = { pathname: '/pricing', search: '?utm_campaign=da_php_2027q1&utm_term=secret' }

let choice: string[] = []
let sent: Record<string, string>[] = []
const calls: string[] = []
let clock = Date.parse('2027-01-02T10:00:00Z')
Date.now = () => clock
const ticks: (() => void)[] = []
const timeouts = new Map<number, () => void>()
let lastTimeout = 0
Object.assign(globalThis, {
  document: page, window: win, Element: FakeElement, location: address, sessionStorage, innerWidth: 1280, innerHeight: 800, scrollY: 0,
  navigator: {}, BroadcastChannel: undefined,
  setInterval: (run: () => void) => ticks.push(run), clearInterval: (at: number) => { ticks[at - 1] = () => {} },
  setTimeout: (run: () => void) => { timeouts.set(++lastTimeout, run); return lastTimeout }, clearTimeout: (at: number) => timeouts.delete(at),
  fetch: async (url: string, init: RequestInit = {}) => {
    calls.push(`${init.method ?? 'GET'} ${url}`)
    if (url.endsWith('/api/events')) {
      const body = JSON.parse(String(init.body))
      check(body.schema_version === 2 && body.events.length <= 20 && String(init.body).length <= 8192, 'a batch is too large or has no version')
      sent.push(...body.events)
      return new Response(null, { status: 204 })
    }
    if (init.method === 'POST') choice = JSON.parse(String(init.body)).categories
    return Response.json({ decided: init.method === 'POST' || choice.length > 0, categories: choice, expires: '2027-06-01T00:00:00Z' })
  },
})
const run = () => { for (const [at, due] of [...timeouts]) { timeouts.delete(at); due() } }
const tick = (time: number) => { clock += time; for (const due of [...ticks]) due() }
const fire = (target: EventTarget, name: string, fields: object = {}) => {
  const event = new Event(name)
  for (const [key, value] of Object.entries(fields)) Object.defineProperty(event, key, { value })
  target.dispatchEvent(event)
}
const click = (element: FakeElement) => { clock += 1000; fire(page, 'click', { target: element, detail: 1, button: 0 }) }

const { installConsent, saveConsent, allowed } = await import('../src/lib/consent')
const { installUsage, track } = await import('../src/lib/usage-events')

installUsage({ surface: 'website', locale: () => 'fr', route: () => 'pricing', interactions: () => true })
await installConsent()

const header = new FakeElement({ 'data-kh-zone': 'site.header' })
const use = () => {
  click(new FakeElement({ 'data-kh-track': 'header.pricing' }, header))
  click(new FakeElement({ 'data-kh-track': 'plan.order', 'data-kh-event': 'plan_select', 'data-kh-plan': 'da-starter', 'data-kh-period': '12', 'data-kh-placement': 'card' }))
  click(new FakeElement({ 'data-kh-track': 'guide.primary_order', 'data-kh-event': 'article_cta', 'data-kh-plan': 'php-starter', 'data-kh-placement': 'end' }, text))
  click(new FakeElement({ 'data-kh-notrack': '' }, header))
  click(new FakeElement({ 'data-kh-track': 'private.button' }, new FakeElement({ 'data-kh-notrack': '' })))
  click(new FakeElement({}, null))
  for (let at = 0; at < 30; at++) {
    clock += 300
    const zone = new FakeElement({ 'data-kh-zone': at < 25 ? 'pricing.table' : 'home.hero' })
    fire(page, 'pointermove', { target: zone, pointerType: 'mouse', clientX: at * 42, clientY: at * 26 })
    fire(page, 'pointermove', { target: new FakeElement({ tag: 'input' }, zone), pointerType: 'mouse', clientX: 5, clientY: 5 })
  }
  Object.assign(globalThis, { scrollY: 3000 })
  fire(page, 'scroll')
  run()
  tick(6000)
  tick(1000)
  track('plan_compare', { bucket: 'm12', placement: 'table' })
  track('checkout_step', { step: 'open', outcome: 'started', plan_code: 'da-starter' })
  track('checkout_error', { code: 'balance_short', step: 'payment' })
  track('migration_start', { code: 'cpanel' })
  track('migration_submit', { code: 'cpanel', bucket: '1to5', outcome: 'ok' })
  track('upgrade_offer_seen', { code: 'disk', plan_code: 'da-starter' })
  track('upgrade_offer_open', { code: 'disk', plan_code: 'da-starter' })
  track('upgrade_result', { code: 'disk', step: 'plan', outcome: 'ok', plan_code: 'da-starter' })
  fire(win, 'pagehide')
}

// Nothing before a choice, and nothing after a refusal.
use()
check(await saveConsent([]), 'a refusal must be saved')
use()
check(sent.length === 0 && storage.size === 0, 'something was sent or stored without permission')
check(calls.every((call) => call.endsWith('/api/consent')), 'a request left without permission')

// Each category alone.
await saveConsent(['i'])
use()
check(sent.length > 0 && sent.every((event) => event.event === 'interaction_summary'), 'interactions alone must send summaries only')
check(storage.size === 0 && sent.every((event) => !event.session && !event.referrer), 'interactions must not open a session')
sent = []
await saveConsent(['a'])
check(sent.length === 0, 'nothing from before the choice may be sent')
use()
check(sent.length > 0 && sent.every((event) => event.event !== 'interaction_summary'), 'audience alone must not send zones')

const audience = sent
sent = []
await saveConsent(['a', 'i'])
use()
const session = sent.find((event) => event.session)?.session ?? ''
check(/^[a-z0-9]{24}$/.test(session), 'the session key has the wrong form')
check(!JSON.stringify(sent).match(/private|secret|search/), 'an address, a term or a private control got through')
const all = [...new Map([...audience, ...sent].map((event) => {
  const stable: Record<string, string> = { ...event }
  if (stable.session) stable.session = '0123456789abcdef01234567'
  return [JSON.stringify(stable), stable]
})).values()]
for (const name of ['page_view', 'control_activate', 'plan_compare', 'plan_select', 'article_read', 'article_cta', 'checkout_step', 'checkout_error', 'migration_start', 'migration_submit', 'upgrade_offer_seen', 'upgrade_offer_open', 'upgrade_result', 'interaction_summary']) {
  check(all.some((event) => event.event === name), `${name} was not sent`)
}
check(['25', '50', '75', '90'].every((level) => all.some((event) => event.zone === 'scroll' && event.bucket === level)), 'a scroll level is missing')
check(all.some((event) => /^grid\.c[0-7]r[0-5]$/.test(event.zone ?? '')), 'the grid cells are missing')

// A batch still waiting when the permission is withdrawn never leaves.
sent = []
track('plan_select', { plan_code: 'da-starter' })
const saving = saveConsent(['i'])
check(!allowed('a') && storage.size === 0, 'a withdrawal must act before the server answers')
await saving
use()
check(sent.every((event) => event.event === 'interaction_summary'), 'a waiting batch left after the withdrawal')

const made = `${JSON.stringify(all, null, 1)}\n`
if (process.argv.includes('--write')) writeFileSync(file, made)
else {
  let kept = ''
  try { kept = readFileSync(file, 'utf8') } catch { /* reported below */ }
  check(kept === made, 'server/tests/client-events.json is out of date: run `bun scripts/test-usage-events.ts --write`, then the Rust tests')
}
if (problems.length) {
  console.error(`Usage events check failed:\n${problems.map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}
console.log(`Usage events check passed: ${all.length} events of the client.`)
process.exit(0)
