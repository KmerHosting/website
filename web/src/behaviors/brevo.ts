// Brevo live chat, loaded only after a deliberate interaction (components/brevo-chat.tsx).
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

export function loadBrevo() {
  if (document.getElementById(BREVO_SCRIPT_ID)) return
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
  // The chat is a user-requested support function, not marketing tracking.
  script.dataset.cookieconsent = 'ignore'
  script.src = BREVO_SCRIPT_SRC
  document.head.appendChild(script)
}

export function openBrevoChat() {
  loadBrevo()
  window.BrevoConversations?.('openChat', true)
}

/**
 * Pages that allow third parties carry data-kh-brevo on <body>: the widget loads on the first
 * pointer or key press. Links and buttons marked data-kh-livechat open the chat on any page.
 */
export function installBrevo() {
  if (document.body.hasAttribute('data-kh-brevo')) {
    const loadOnInteraction = () => {
      window.removeEventListener('pointerdown', loadOnInteraction)
      window.removeEventListener('keydown', loadOnInteraction)
      loadBrevo()
    }
    window.addEventListener('pointerdown', loadOnInteraction, { once: true, passive: true })
    window.addEventListener('keydown', loadOnInteraction, { once: true })
  }
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-kh-livechat]') : null
    if (!target) return
    event.preventDefault()
    openBrevoChat()
  })
}
