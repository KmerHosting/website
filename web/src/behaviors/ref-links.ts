// Adds ?ref=CODE to links that lead to the dashboard. It runs when a link is hovered, focused,
// touched or clicked, so every link counts (header, footer, catalog buttons, order links) without
// each one being edited, and a copied link address carries the code as well.
// Same behaviour as components/ref-links.tsx of the Next.js site.
import { REF_COOKIE, SUB_COOKIE, cleanRef, cleanSub } from '@/lib/ref-code'

const DASH_HOST = 'dash.kmerhosting.com'

function cookieValue(name: string) {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null
}

export function installRefLinks() {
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
    const code = cleanRef(cookieValue(REF_COOKIE))
    if (!code) return
    url.searchParams.set('ref', code)
    const sub = cleanSub(cookieValue(SUB_COOKIE))
    if (sub) url.searchParams.set('sub', sub)
    anchor.href = url.toString()
  }
  const events = ['pointerover', 'focusin', 'touchstart', 'pointerdown', 'click', 'contextmenu'] as const
  for (const name of events) document.addEventListener(name, decorate, { capture: true, passive: true })
}
