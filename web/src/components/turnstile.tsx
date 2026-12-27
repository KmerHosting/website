// Cloudflare Turnstile widget (components/turnstile.tsx): loads the script once, renders the
// widget, reports the token, and resets when `resetKey` changes. Used inside form islands.
import { createEffect, createUniqueId, on, onCleanup, onMount, Show } from 'solid-js'

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string
        callback: (token: string) => void
        'expired-callback': () => void
        'error-callback': () => void
        theme?: 'light' | 'dark' | 'auto'
      }) => string
      reset: (widgetId?: string) => void
      remove: (widgetId: string) => void
    }
  }
}

// Widget "KmerHosting Website forms" (kmerhosting.com only); the dash has its own widget.
const siteKey = import.meta.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAGT70enm_hOapdJQ'

export function Turnstile(props: { onToken: (token: string | null) => void; resetKey: number }) {
  const id = `turnstile-${createUniqueId()}`
  let container: HTMLDivElement | undefined
  let widgetId: string | null = null

  onMount(() => {
    if (!siteKey) {
      props.onToken(null)
      return
    }
    // The page carries this label in its own language (document.tsx).
    container?.setAttribute('aria-label', document.body.dataset.khBotCheck || 'Bot verification')
    let active = true
    const render = () => {
      if (!active || !container || !window.turnstile || widgetId) return
      widgetId = window.turnstile.render(container, {
        sitekey: siteKey,
        theme: 'auto',
        callback: (token) => props.onToken(token),
        'expired-callback': () => props.onToken(null),
        'error-callback': () => props.onToken(null),
      })
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-kmerhosting-turnstile="true"]')
    if (existing) {
      if (window.turnstile) render()
      else existing.addEventListener('load', render, { once: true })
    } else {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.kmerhostingTurnstile = 'true'
      script.addEventListener('load', render, { once: true })
      document.head.appendChild(script)
    }
    onCleanup(() => {
      active = false
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId)
        widgetId = null
      }
    })
  })

  createEffect(on(() => props.resetKey, () => {
    if (!siteKey || !window.turnstile || !widgetId) return
    props.onToken(null)
    window.turnstile.reset(widgetId)
  }, { defer: true }))

  return (
    <Show when={siteKey}>
      <div id={id} ref={container} />
    </Show>
  )
}
