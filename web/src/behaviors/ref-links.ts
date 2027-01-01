// Adds ?ref=CODE to links that lead to the dashboard. It runs when a link is hovered, focused,
// touched or clicked, so every link counts (header, footer, catalog buttons, order links) without
// each one being edited, and a copied link address carries the code as well.
// The code is kept in cookies only with the visitor's permission ('m' in lib/consent.ts, and
// server/src/app.rs). Without it, the code in the address of this page serves for this page only.
import { allowed, onConsentChange, onWithdraw } from '@/lib/consent'
import { REF_COOKIE, REF_MAX_AGE, SUB_COOKIE, cleanRef, cleanSub } from '@/lib/ref-code'

const DASH_HOST = 'dash.kmerhosting.com'

function cookieValue(name: string) {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

function fromAddress() {
  const query = new URLSearchParams(window.location.search)
  return { code: cleanRef(query.get('ref')), sub: cleanSub(query.get('sub')) }
}

function attribution() {
  const here = fromAddress()
  if (here.code || !allowed('m')) return here
  return { code: cleanRef(cookieValue(REF_COOKIE)), sub: cleanSub(cookieValue(SUB_COOKIE)) }
}

function write(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value}; Path=/; Max-Age=${maxAge}; Secure; SameSite=Lax`
}

export function installRefLinks() {
  // Accepted on the page where the visitor arrived: the server could not write it with that page.
  onConsentChange(() => {
    const { code, sub } = fromAddress()
    if (!allowed('m') || !code) return
    write(REF_COOKIE, code, REF_MAX_AGE)
    write(SUB_COOKIE, sub ?? '', sub ? REF_MAX_AGE : 0)
  })
  onWithdraw('m', () => { for (const name of [REF_COOKIE, SUB_COOKIE]) write(name, '', 0) })
  const decorate = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const anchor = target.closest('a[href]')
    if (!(anchor instanceof HTMLAnchorElement)) return
    let url: URL
    try {
      url = new URL(anchor.href, window.location.href)
    } catch {
      return
    }
    if (url.hostname !== DASH_HOST || url.searchParams.has('ref')) return
    const { code, sub } = attribution()
    if (!code) return
    url.searchParams.set('ref', code)
    if (sub) url.searchParams.set('sub', sub)
    anchor.href = url.toString()
  }
  const events = ['pointerover', 'focusin', 'touchstart', 'pointerdown', 'click', 'contextmenu'] as const
  for (const name of events) document.addEventListener(name, decorate, { capture: true, passive: true })
}
