// The language suggestion card is printed by the Rust server (it depends on the visitor's
// country). Choosing a language or closing the card hides it for good, with the same cookies as
// components/language-suggestion.tsx of the Next.js site.
import { localeCookie, normalizeLocale } from '@kmerhosting/i18n'

const LANGUAGE_HINT_COOKIE = 'kh_lang_hint'

function sharedDomain() {
  return window.location.hostname.endsWith('kmerhosting.com') ? '.kmerhosting.com' : undefined
}

function remember() {
  const domain = sharedDomain()
  document.cookie = `${LANGUAGE_HINT_COOKIE}=dismissed; Path=/; Max-Age=15552000; SameSite=Lax; Secure${domain ? `; Domain=${domain}` : ''}`
}

const ATTENTION_CLASS = 'language-suggestion--attention'

// Pulse the card border and glow for 5 seconds (5 cycles of 1 s, see language-suggestion.scss),
// then leave it still. Hover, focus or click stops it at once. No pulse with reduced motion.
function startAttention(card: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const stop = () => {
    card.classList.remove(ATTENTION_CLASS)
    card.removeEventListener('animationend', stop)
    card.removeEventListener('pointerenter', stop)
    card.removeEventListener('focusin', stop)
    card.removeEventListener('pointerdown', stop)
  }
  card.addEventListener('animationend', stop)
  card.addEventListener('pointerenter', stop)
  card.addEventListener('focusin', stop)
  card.addEventListener('pointerdown', stop)
  requestAnimationFrame(() => card.classList.add(ATTENTION_CLASS))
}

export function installLanguageSuggestion() {
  const card = document.querySelector<HTMLElement>('.language-suggestion')
  if (!card) return
  startAttention(card)
  card.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const option = target?.closest<HTMLAnchorElement>('.language-suggestion__option')
    if (option) {
      remember()
      const code = normalizeLocale(option.hreflang)
      if (code) document.cookie = localeCookie(code, sharedDomain())
      return
    }
    if (target?.closest('.language-suggestion__close')) {
      remember()
      card.remove()
    }
  })
}
