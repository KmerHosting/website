// The privacy card, the preferences dialog and the question before the live chat. One copy for the
// website and, through /visits.js, for the blog and the documentation: no framework, its own styles
// in a shadow root, so the page around it cannot change it and is not changed by it.
// The texts are static files, /consent/<language>.json (src/lib/i18n/consent), read only when something is shown.
import english from './i18n/consent/en.json'
import { consent, privacySignal, saveConsent, type ConsentCategory } from './consent'

export type ConsentTexts = typeof english
type Settings = {
  /** Language of the page, one of the 26. Asked each time: the documentation changes page without a reload. */
  locale: () => string
  /** Where to put the card: 'first' so that the keyboard meets it early, 'last' in pages drawn by another framework. */
  place?: 'first' | 'last'
  openChat?: () => void
}

/** Set on <html> while the card is shown, so that other cards at the bottom can make room. */
const SHOWN = 'khConsentCard'
const CLOSED = 'kh_consent_closed'
const RTL = ['ar', 'fa', 'ur']
const CHOICES: readonly { category: ConsentCategory; title: keyof ConsentTexts; text: keyof ConsentTexts }[] = [
  { category: 'a', title: 'aTitle', text: 'aText' },
  { category: 'i', title: 'iTitle', text: 'iText' },
  { category: 'c', title: 'cTitle', text: 'cText' },
  { category: 'm', title: 'mTitle', text: 'mText' },
]

const STYLES = `
:host { --bg: #fff; --layer: #f4f4f4; --layer-hover: #e8e8e8; --text: #161616; --muted: #525252; --line: #c6c6c6; --brand: #1a73e8; --brand-hover: #1765cc; --on-brand: #fff; --link: #1765cc; --error: #b3261e; }
:host([data-dark]) { --bg: #262626; --layer: #393939; --layer-hover: #474747; --text: #f4f4f4; --muted: #c6c6c6; --line: #6f6f6f; --brand: #8ab4f8; --brand-hover: #aecbfa; --on-brand: #161616; --link: #8ab4f8; --error: #ffb4ab; }
* { box-sizing: border-box; }
h2, h3, p { margin: 0; }
.card, dialog { color: var(--text); background: var(--bg); border: 1px solid var(--line); border-radius: 1rem; box-shadow: 0 .75rem 2rem rgb(0 0 0 / 22%); font-size: .875rem; line-height: 1.45; text-align: start; letter-spacing: normal; }
.card { position: fixed; z-index: 8900; inset-block-end: 1rem; inset-inline-end: auto; right: 1rem; left: auto; inline-size: min(25rem, calc(100vw - 2rem)); max-block-size: calc(100vh - 2rem); max-block-size: calc(100dvh - 2rem); overflow: auto; overscroll-behavior: contain; padding: 1rem; }
h2 { font-size: 1rem; line-height: 1.35; font-weight: 600; }
.card h2 { padding-inline-end: 2.25rem; }
.card p { margin-block-start: .5rem; }
p { color: var(--muted); overflow-wrap: break-word; }
button { font: inherit; cursor: pointer; }
.action { min-block-size: 2.75rem; padding: .5rem 1rem; border: 1px solid transparent; border-radius: .75rem; background: var(--brand); color: var(--on-brand); font-weight: 500; text-align: center; overflow-wrap: anywhere; }
.action:hover { background: var(--brand-hover); }
.action.quiet { background: var(--layer); color: var(--text); }
.action.quiet:hover { background: var(--layer-hover); }
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); gap: .5rem; margin-block-start: 1rem; }
.more { display: flex; flex-wrap: wrap; align-items: center; gap: .25rem 1rem; margin-block-start: .5rem; }
.text { min-block-size: 2.75rem; padding: .25rem 0; border: 0; background: none; color: var(--link); text-decoration: underline; text-underline-offset: .15em; display: inline-flex; align-items: center; }
.close { position: absolute; inset-block-start: .5rem; inset-inline-end: .5rem; display: grid; place-items: center; inline-size: 2.5rem; block-size: 2.5rem; padding: 0; border: 0; border-radius: .75rem; background: none; color: var(--text); }
.close:hover { background: var(--layer); }
:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }
dialog { inline-size: min(38rem, calc(100vw - 2rem)); max-inline-size: none; max-block-size: calc(100vh - 2rem); max-block-size: calc(100dvh - 2rem); margin: auto; padding: 0; overflow: auto; overscroll-behavior: contain; }
dialog.small { inline-size: min(26rem, calc(100vw - 2rem)); }
dialog::backdrop { background: rgb(0 0 0 / 55%); }
.inside { position: relative; padding: 1.25rem; }
dialog h2 { font-size: 1.25rem; padding-inline-end: 2.5rem; }
dialog h2 + p { margin-block-start: .5rem; }
.choice { display: grid; grid-template-columns: 1fr auto; gap: .25rem 1rem; align-items: start; padding-block: 1rem; border-block-end: 1px solid var(--line); }
.choice h3 { font-size: 1rem; line-height: 1.4; font-weight: 600; }
.choice p { grid-column: 1 / -1; }
.choice label { cursor: pointer; }
.fixed { color: var(--muted); font-size: .8125rem; }
.switch { appearance: none; position: relative; inline-size: 3rem; block-size: 1.75rem; margin: 0; border: 1px solid var(--muted); border-radius: 1rem; background: var(--layer); cursor: pointer; flex: none; }
.switch::before { content: ''; position: absolute; inset-block-start: .25rem; inset-inline-start: .25rem; inline-size: 1.125rem; block-size: 1.125rem; border-radius: 50%; background: var(--muted); transition: inset-inline-start .15s; }
.switch:checked { background: var(--brand); border-color: var(--brand); }
.switch:checked::before { inset-inline-start: 1.5rem; background: var(--on-brand); }
.switch:disabled { opacity: .5; cursor: not-allowed; }
.actions { position: sticky; inset-block-end: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); gap: .5rem; padding: 1rem 1.25rem; background: var(--bg); border-block-start: 1px solid var(--line); }
.small .actions { position: static; border: 0; padding-block-start: 0; }
.failed { margin-block-start: .75rem; color: var(--error); }
.failed:empty { display: none; }
@media (max-width: 42rem) { .card { right: .75rem; left: .75rem; inset-block-end: .75rem; inline-size: auto; padding: .875rem; } .card h2 { font-size: .9375rem; } .card { font-size: .8125rem; } .inside { padding: 1rem; } .actions { padding: .75rem 1rem; } }
@media (max-width: 42rem) and (max-height: 42rem) { .actions { position: static; } }
@media (prefers-reduced-motion: reduce) { .switch::before { transition: none; } }
@media (forced-colors: active) { .switch { appearance: auto; } .switch::before { content: none; } }
@media print { :host { display: none; } }
`

let settings: Settings = { locale: () => 'en' }
let root: ShadowRoot | null = null
let card: HTMLElement | null = null
let dialog: HTMLDialogElement | null = null
const loaded = new Map<string, ConsentTexts>([['en', english]])

async function texts(locale: string): Promise<ConsentTexts> {
  const known = loaded.get(locale)
  if (known) return known
  try {
    const answer = await fetch(`/consent/${locale}.json`)
    if (!answer.ok) return english
    const found = { ...english, ...(await answer.json() as Partial<ConsentTexts>) }
    loaded.set(locale, found)
    return found
  } catch {
    return english
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Record<string, string> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  element.append(...children)
  return element
}

function action(label: string, className: string, run: () => void) {
  const button = el('button', { type: 'button', class: className }, label)
  button.addEventListener('click', run)
  return button
}

function closeButton(label: string, run: () => void) {
  const button = action('', 'close', run)
  button.setAttribute('aria-label', label)
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  for (const [name, value] of Object.entries({ viewBox: '0 0 16 16', width: '16', height: '16', 'aria-hidden': 'true' })) icon.setAttribute(name, value)
  const lines = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  for (const [name, value] of Object.entries({ d: 'M3 3l10 10M13 3L3 13', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })) lines.setAttribute(name, value)
  icon.append(lines)
  button.append(icon)
  return button
}

/** Is the page dark? The theme attribute of our pages, the class of the documentation, or the page itself. */
function dark() {
  const page = document.documentElement
  const carbon = page.dataset.carbonTheme
  if (carbon) return carbon === 'g100' || carbon === 'g90'
  if (page.classList.contains('dark')) return true
  if (page.classList.contains('light')) return false
  const color = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)?.map(Number)
  return !!color && color[3] !== 0 && color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11 < 110
}

function shadow(): ShadowRoot {
  if (!root) {
    const host = el('div', { id: 'kh-consent', 'data-kh-notrack': '' })
    root = host.attachShadow({ mode: 'open' })
    try {
      const sheet = new CSSStyleSheet()
      sheet.replaceSync(STYLES)
      root.adoptedStyleSheets = [sheet]
    } catch {
      root.append(el('style', {}, STYLES))
    }
    const follow = () => host.toggleAttribute('data-dark', dark())
    follow()
    new MutationObserver(follow).observe(document.documentElement, { attributes: true, attributeFilter: ['data-carbon-theme', 'class'] })
  }
  // A page that redraws its body can lose the host.
  if (!root.host.isConnected) document.body[settings.place === 'first' ? 'prepend' : 'append'](root.host)
  const locale = settings.locale()
  root.host.setAttribute('lang', locale)
  root.host.setAttribute('dir', RTL.includes(locale) ? 'rtl' : 'ltr')
  return root
}

const policyHref = () => `${settings.locale() === 'en' ? '' : `/${settings.locale()}`}/cookies`
const ticketHref = () => `${settings.locale() === 'en' ? '' : `/${settings.locale()}`}/support`

export function hideCard() {
  card?.remove()
  card = null
  delete document.documentElement.dataset[SHOWN]
}

function closedHere() {
  try { return sessionStorage.getItem(CLOSED) === '1' } catch { return false }
}

const everything = () => CHOICES.map((choice) => choice.category).filter((category) => !(category === 'm' && privacySignal()))

/** First level: shown only when no choice exists, never over the page, never taking the focus. */
export async function showCard() {
  if (card || closedHere()) return
  const t = await texts(settings.locale())
  if (card || !consent().known || consent().decided) return
  const failed = el('p', { class: 'failed', role: 'alert' })
  const save = async (categories: readonly ConsentCategory[]) => {
    failed.textContent = ''
    if (await saveConsent(categories)) hideCard()
    else failed.textContent = t.failed
  }
  card = el('section', { class: 'card', 'aria-labelledby': 'card-title', 'aria-describedby': 'card-text' },
    el('h2', { id: 'card-title' }, t.title),
    closeButton(t.close, () => {
      // Nothing is accepted and nothing is saved: only this tab stops asking.
      try { sessionStorage.setItem(CLOSED, '1') } catch { /* asked again on the next page */ }
      hideCard()
    }),
    el('p', { id: 'card-text' }, t.body),
    failed,
    // The two answers have the same weight.
    el('div', { class: 'pair' },
      action(t.accept, 'action', () => void save(everything())),
      action(t.reject, 'action', () => void save([])),
    ),
    el('div', { class: 'more' },
      action(t.manage, 'text', () => void openPreferences()),
      el('a', { class: 'text', href: policyHref() }, t.policy),
    ),
  )
  shadow().append(card)
  document.documentElement.dataset[SHOWN] = ''
}

/** Opens a dialog, and gives the focus back to the control that opened it. */
function show(next: HTMLDialogElement) {
  const inside = root?.activeElement as HTMLElement | null
  const before = inside ?? (document.activeElement as HTMLElement | null)
  dialog?.close()
  dialog = next
  shadow().append(next)
  next.addEventListener('click', (event) => { if (event.target === next) next.close() })
  next.addEventListener('close', () => {
    next.remove()
    if (dialog === next) dialog = null
    if (before?.isConnected) before.focus()
  })
  next.showModal()
}

/** Second level: each category by itself, off unless it was chosen before. */
export async function openPreferences() {
  const t = await texts(settings.locale())
  const current = consent().categories
  const failed = el('p', { class: 'failed', role: 'alert' })
  const switches = CHOICES.map(({ category, title, text }) => {
    const blocked = category === 'm' && privacySignal()
    const input = el('input', { type: 'checkbox', role: 'switch', class: 'switch', id: `choice-${category}`, 'aria-describedby': `text-${category}` })
    input.checked = !blocked && current.includes(category)
    input.disabled = blocked
    return {
      category,
      input,
      line: el('div', { class: 'choice' },
        el('h3', {}, el('label', { for: `choice-${category}` }, t[title])),
        input,
        el('p', { id: `text-${category}` }, blocked ? `${t[text]} ${t.gpc}` : t[text]),
      ),
    }
  })
  const save = async (categories: readonly ConsentCategory[]) => {
    failed.textContent = ''
    if (await saveConsent(categories)) {
      hideCard()
      next.close()
    } else failed.textContent = t.failed
  }
  const next: HTMLDialogElement = el('dialog', { 'aria-labelledby': 'prefs-title', 'aria-describedby': 'prefs-intro' },
    el('div', { class: 'inside' },
      el('h2', { id: 'prefs-title' }, t.title),
      el('p', { id: 'prefs-intro' }, t.intro),
      el('div', { class: 'choice' },
        el('h3', {}, t.need),
        el('span', { class: 'fixed' }, t.always),
        el('p', {}, t.needText),
      ),
      ...switches.map((item) => item.line),
      el('a', { class: 'text', href: policyHref() }, t.policy),
      failed,
      closeButton(t.close, () => next.close()),
    ),
    el('div', { class: 'actions' },
      action(t.save, 'action', () => void save(switches.filter((item) => item.input.checked).map((item) => item.category))),
      action(t.reject, 'action quiet', () => void save([])),
      action(t.accept, 'action quiet', () => void save(everything())),
    ),
  )
  show(next)
}

/** Before the live chat, when it was not accepted: starting it accepts the chat and nothing else. */
export async function askForChat() {
  const t = await texts(settings.locale())
  const failed = el('p', { class: 'failed', role: 'alert' })
  const next: HTMLDialogElement = el('dialog', { class: 'small', 'aria-labelledby': 'chat-title', 'aria-describedby': 'chat-text' },
    el('div', { class: 'inside' },
      el('h2', { id: 'chat-title' }, t.chatTitle),
      el('p', { id: 'chat-text' }, t.chatText),
      failed,
      closeButton(t.cancel, () => next.close()),
    ),
    el('div', { class: 'actions' },
      action(t.chatStart, 'action', async () => {
        failed.textContent = ''
        if (await saveConsent([...new Set([...consent().categories, 'c' as const])])) {
          hideCard()
          next.close()
          settings.openChat?.()
        } else failed.textContent = t.failed
      }),
      action(t.chatTicket, 'action quiet', () => { location.href = ticketHref() }),
    ),
  )
  show(next)
}

export function setupConsentUi(given: Settings) {
  settings = given
}
