// Brevo live chat (components/brevo-chat.tsx). It never loads by itself: only when the visitor has
// accepted the chat ('c' in lib/consent.ts), in the preferences or by starting a conversation.
import { allowed, onConsentChange, onWithdraw } from '@/lib/consent'

const BREVO_SCRIPT_ID = 'brevo-conversations-loader'
const BREVO_SCRIPT_SRC = 'https://conversations-widget.brevo.com/brevo-conversations.js'

declare global {
  interface Window {
    BrevoConversationsID?: string
    BrevoConversationsSetup?: {
      buttonStyle: string
      buttonPosition: string
      colors: { buttonText: string; buttonBg: string }
      zIndex: number
    }
    BrevoConversations?: ((...args: unknown[]) => void) & { q?: unknown[][] }
  }
}

function loadBrevo(): boolean {
  if (!allowed('c')) return false
  if (document.getElementById(BREVO_SCRIPT_ID)) return true
  window.BrevoConversationsID = '6a7aedcf6b45c5291c0206b5'
  window.BrevoConversations = window.BrevoConversations || ((...args: unknown[]) => {
    const queue = window.BrevoConversations as ((...queuedArgs: unknown[]) => void) & { q?: unknown[][] }
    queue.q = queue.q || []
    queue.q.push(args)
  })
  window.BrevoConversationsSetup = {
    buttonStyle: 'round',
    buttonPosition: 'br',
    colors: { buttonText: '#ffffff', buttonBg: '#1a73e8' },
    zIndex: 10000,
  }
  const script = document.createElement('script')
  script.id = BREVO_SCRIPT_ID
  script.async = true
  script.src = BREVO_SCRIPT_SRC
  document.head.appendChild(script)
  return true
}

export function openBrevoChat() {
  if (loadBrevo()) window.BrevoConversations?.('openChat', true)
}

/** What the widget keeps in this browser. */
function forget() {
  try {
    for (const name of Object.keys(localStorage)) if (/^(Brevo|Sib)Conversations/.test(name)) localStorage.removeItem(name)
  } catch { /* storage blocked */ }
}

/** Has the visitor typed something that a reload would lose? */
function typing() {
  return [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('main input, main textarea')]
    .some((field) => (field instanceof HTMLInputElement && (field.type === 'checkbox' || field.type === 'radio') ? field.checked !== field.defaultChecked : field.value !== field.defaultValue))
}

/**
 * `ask` opens the question shown before the first chat. Pages that allow other companies carry
 * data-kh-brevo on <body>: once accepted, the chat button loads there on the first pointer or key
 * press. Links marked data-kh-livechat open the chat on any page.
 */
export function installBrevo(ask: () => void) {
  let waiting = false
  const loadOnInteraction = () => {
    window.removeEventListener('pointerdown', loadOnInteraction)
    window.removeEventListener('keydown', loadOnInteraction)
    waiting = false
    loadBrevo()
  }
  const arm = () => {
    if (waiting || !allowed('c') || !document.body.hasAttribute('data-kh-brevo')) return
    waiting = true
    window.addEventListener('pointerdown', loadOnInteraction, { passive: true })
    window.addEventListener('keydown', loadOnInteraction)
  }
  onConsentChange((next) => {
    arm()
    if (next.known && !next.categories.includes('c')) forget()
  })
  arm()
  onWithdraw('c', () => {
    const script = document.getElementById(BREVO_SCRIPT_ID)
    if (!script) return
    script.remove()
    document.querySelectorAll('[id^="brevo-conversations"], [class^="brevo-conversations"]').forEach((node) => node.remove())
    forget()
    // A script that already runs only stops with its page: open the page again, unless something typed would be lost.
    if (!typing()) setTimeout(() => location.reload(), 300)
  })
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-kh-livechat]') : null
    if (!target) return
    event.preventDefault()
    if (allowed('c')) openBrevoChat()
    else ask()
  })
}
