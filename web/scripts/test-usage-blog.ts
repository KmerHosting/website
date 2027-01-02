// The statistics of the blog in the browser: every language is classified, its search says what happened
// and never the words, nothing leaves without the choice, and a link to the dashboard or the portal keeps
// where the visit came from (src/lib/usage-events.ts, `kh_from`). Same stand-in for a page as
// test-usage-events.ts, smaller.
import { blogRoute, LANGUAGES, linkUse } from '../src/lib/usage-routes'

const problems: string[] = []
const check = (ok: unknown, text: string) => { if (!ok) problems.push(text) }

// --- Addresses ---
for (const code of LANGUAGES) {
  const base = code === 'en' ? '/blog' : `/${code}/blog`
  for (const [rest, key] of [['', 'home'], ['/', 'home'], ['/about', 'about'], ['/news', 'section.news'], ['/guides', 'section.guides'], ['/stories', 'section.stories'], ['/articles/a-title', 'guide']]) {
    check(blogRoute(base + rest) === key, `${base}${rest}: expected ${key}, got ${blogRoute(base + rest)}`)
  }
  check(linkUse({ href: `${base}/articles/a-title` }, { origin: 'https://kmerhosting.com', pathname: '/' })?.khTrack === 'link.blog', `${base}: a link to the blog has no name`)
}
for (const path of ['/', '/fr', '/pricing', '/blogs', '/xx/blog', '/blog/share/x', '/blog/articles/a/b']) check(blogRoute(path) === null, `${path} is not a page of the blog`)

// --- A page of the blog ---
class FakeElement {
  constructor(public attributes: Record<string, string> = {}) {}
  get dataset() { return { khNotrack: this.attributes['data-kh-notrack'] } }
  get href() { return this.attributes.href }
  hasAttribute(name: string) { return name in this.attributes }
  getAttribute(name: string) { return this.attributes[name] ?? null }
  setAttribute(name: string, value: string) { this.attributes[name] = value }
  closest(selector: string) { return selector.split(',').some((part) => part === 'a[href]' ? 'href' in this.attributes : part.slice(1, -1) in this.attributes) ? this : null }
}
const storage = new Map<string, string>()
const page = new EventTarget()
const win = new EventTarget()
Object.assign(page, { visibilityState: 'visible', referrer: 'https://www.google.cm/', querySelector: () => null })
let choice: string[] | null = null
let sent: Record<string, string>[] = []
const due: (() => void)[] = []
Object.assign(globalThis, {
  document: page, window: win, Element: FakeElement, navigator: {}, BroadcastChannel: undefined,
  location: { pathname: '/zh-Hant/blog', search: '', hash: '', origin: 'https://kmerhosting.com' },
  sessionStorage: new Proxy({
    getItem: (name: string) => storage.get(name) ?? null,
    setItem: (name: string, value: string) => void storage.set(name, value),
    removeItem: (name: string) => void storage.delete(name),
  }, { ownKeys: () => [...storage.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }),
  setInterval: () => 0, clearInterval: () => {}, clearTimeout: () => {}, setTimeout: (run: () => void) => due.push(run),
  fetch: async (url: string, init: RequestInit = {}) => {
    if (url.endsWith('/api/events')) { sent.push(...JSON.parse(String(init.body)).events); return new Response(null, { status: 204 }) }
    if (init.method === 'POST') choice = JSON.parse(String(init.body)).categories
    return Response.json({ decided: choice !== null, categories: choice ?? [], expires: '2099-01-01T00:00:00Z' })
  },
})
const { installConsent, readConsent, saveConsent } = await import('../src/lib/consent')
const { installUsage } = await import('../src/lib/usage-events')
installUsage({ surface: 'blog', locale: () => 'zh-Hant', route: () => blogRoute(location.pathname), article: () => 'da-b01' })
await installConsent()

const search = (detail: unknown) => page.dispatchEvent(new CustomEvent('kh:search', { detail }))
const all = () => {
  search({ event: 'search_open', query: 'secret words', article_key: 'da-b01' })
  search({ event: 'search_empty', bucket: '1', text: 'secret words' })
  for (const bucket of ['1', '2to3', '4to10', 'gt10']) search({ event: 'search_select', bucket })
  for (const wrong of [null, {}, 'search_open', { event: 'page_view' }, { event: 'search_select' }, { event: 'search_select', bucket: 'secret' }, { event: 'search_typed' }]) search(wrong)
  win.dispatchEvent(new Event('pagehide'))
}
const follow = (attributes: Record<string, string>) => {
  const link = new FakeElement({ ...attributes })
  const click = new Event('click')
  Object.defineProperties(click, { target: { value: link }, detail: { value: 1 }, button: { value: 0 } })
  page.dispatchEvent(click)
  const followed = link.href
  for (const run of due.splice(0)) run()
  check(link.href === attributes.href, 'a link keeps the word after the click')
  return followed
}
const order = 'https://dash.kmerhosting.com/?view=shared-hosting&plan=php-starter&months=12&support=unmanaged&order=1'
const quiet = (when: string) => {
  all()
  check(sent.length === 0, `${when}: something was sent`)
  check(storage.size === 0, `${when}: something was stored`)
  check(follow({ href: order }) === order, `${when}: a link was changed`)
}

quiet('no choice')
await saveConsent([])
quiet('refusal')
await saveConsent(['i'])
quiet('interactions only')
await saveConsent(['a'])
check(sent.length === 0, 'what happened before the choice was sent')
all()
check(sent.map((event) => `${event.event} ${event.bucket ?? ''}`.trim()).join() === 'page_view,search_open,search_empty,search_select 1,search_select 2to3,search_select 4to10,search_select gt10', `wrong events: ${JSON.stringify(sent)}`)
check(sent.every((event) => event.surface === 'blog' && event.locale === 'zh-Hant' && event.route_key === 'home'), 'surface, language or page missing')
check(sent.slice(1).every((event) => !event.article_key) && !JSON.stringify(sent).includes('secret'), 'a search said more than what happened')

check(follow({ href: order }) === `${order}&kh_from=google`, 'the source is not passed on')
check(follow({ href: 'https://lxc.kmerhosting.com/deploy#plans' }) === 'https://lxc.kmerhosting.com/deploy?kh_from=google#plans', 'the source is not passed on to the portal')
for (const other of ['https://example.com/', 'https://kmerhosting.com/pricing', 'http://dash.kmerhosting.com/', 'https://dash.kmerhosting.com.evil.example/', 'https://customer.kmerhosting.com/', 'mailto:support@kmerhosting.com']) check(follow({ href: other }) === other, `${other} must not change`)
check(follow({ href: order, 'data-kh-notrack': '' }) === order, 'a link left out must not change')
const from = (values: object) => storage.set('kh_origin', JSON.stringify({ at: Date.now(), referrer: '', utm_source: '', utm_campaign: '', article: '', ...values }))
for (const [values, word] of [
  [{ referrer: 'chatgpt.com', article: 'da-b01' }, 'chatgpt.da-b01'], [{ utm_source: 'chatgpt.com', referrer: 'www.google.com' }, 'chatgpt'], [{ article: 'a-ba7816bf' }, 'site.a-ba7816bf'],
  [{ referrer: 'gemini.google.com' }, 'gemini'], [{ referrer: 'm.facebook.com' }, 'facebook'], [{ referrer: 't.co' }, 'x'],
  [{}, ''], [{ referrer: 'private-name.example' }, ''], [{ utm_source: 'somebody@example.com' }, ''], [{ referrer: 'mail.google.com' }, ''], [{ article: 'other' }, ''], [{ article: 'secret' }, ''],
] as const) {
  from(values)
  check(follow({ href: order }) === (word ? `${order}&kh_from=${word}` : order), `${JSON.stringify(values)}: wrong word`)
}

// Withdrawn on another site or in another tab: this page learns it when it is shown again.
sent = []
choice = []
search({ event: 'search_open' })
page.dispatchEvent(new Event('visibilitychange'))
await readConsent()
quiet('withdrawal elsewhere')

if (problems.length) {
  console.error(`Blog statistics check failed:\n${problems.map((item) => `- ${item}`).join('\n')}`)
  process.exit(1)
}
console.log(`Blog statistics check passed: ${LANGUAGES.length} languages.`)
process.exit(0)
