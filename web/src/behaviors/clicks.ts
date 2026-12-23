// Click statistics of the website: the first page of a visit and every link click are sent to
// POST /api/clicks (server/src/clicks.rs), which the Admin Console shows. No cookie: where the
// visit comes from and its random number stay in sessionStorage and go away with the tab.
const KEY = 'kh_visit'

type Visit = { visit: string; referrer: string; utm: string }

function send(event: Record<string, string>) {
  // A beacon still leaves when the click opens another page.
  navigator.sendBeacon?.('/api/clicks', JSON.stringify(event))
}

/** The visit of this tab; a new one starts on its first page. */
function currentVisit(): { visit: Visit; isNew: boolean } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Visit | null
    if (saved?.visit) return { visit: saved, isNew: false }
  } catch { /* storage blocked or unreadable: count this page as a visit */ }
  const visit: Visit = {
    visit: Math.random().toString(36).slice(2, 12),
    // Without the query: only the site it comes from is used.
    referrer: document.referrer.split('?')[0].slice(0, 300),
    utm: (new URLSearchParams(window.location.search).get('utm_source') || '').slice(0, 60),
  }
  try { sessionStorage.setItem(KEY, JSON.stringify(visit)) } catch { /* storage blocked */ }
  return { visit, isNew: true }
}

/** The address of a link without its query: "/pricing" here, "https://dash…/login" elsewhere. */
export function linkTarget(href: string, base: string): string | null {
  let url: URL
  try {
    url = new URL(href, base)
  } catch {
    return null
  }
  if (url.protocol === 'mailto:' || url.protocol === 'tel:') return url.protocol + url.pathname
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  return url.origin === new URL(base).origin ? url.pathname : url.origin + url.pathname
}

export function installClicks() {
  // The invoice check page holds private links and has no statistics at all.
  if (/\/verify-invoice\/?$/.test(window.location.pathname)) return
  const { visit, isNew } = currentVisit()
  const page = window.location.pathname
  if (isNew) send({ kind: 'visit', page, ...visit })
  const onClick = (event: MouseEvent) => {
    // auxclick also fires for the right button, which only opens a menu.
    if (event.type === 'auxclick' && event.button !== 1) return
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!(anchor instanceof HTMLAnchorElement)) return
    const target = linkTarget(anchor.href, window.location.href)
    if (!target) return
    const label = (anchor.getAttribute('aria-label') || anchor.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
    send({ kind: 'click', page, target, label, ...visit })
  }
  document.addEventListener('click', onClick, { capture: true, passive: true })
  document.addEventListener('auxclick', onClick, { capture: true, passive: true })
}
