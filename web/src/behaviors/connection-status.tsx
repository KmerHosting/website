// A pill stays at the bottom of the screen while the browser is offline, and a short
// confirmation appears when the connection is back (components/connection-status.tsx).
// The labels come from data attributes on <body>, set by the renderer in the page language.
import { CheckmarkFilled, CloudOffline } from '@/carbon/icons'
import { render } from 'solid-js/web'
import { createSignal, Show } from 'solid-js'

export function installConnectionStatus() {
  const offlineLabel = document.body.dataset.khOffline || 'You are offline'
  const onlineLabel = document.body.dataset.khOnline || 'Back online'
  const [state, setState] = createSignal<'idle' | 'offline' | 'back'>('idle')
  const host = document.createElement('div')
  host.style.display = 'contents'
  document.body.appendChild(host)
  render(() => (
    <Show when={state() !== 'idle'}>
      <div class="kh-connection">
        <div class={`kh-connection__pill${state() === 'offline' ? '' : ' kh-connection__pill--online'}`} role="status" aria-live="polite">
          <Show when={state() === 'offline'} fallback={<CheckmarkFilled size={20} aria-hidden="true" />}>
            <CloudOffline size={20} aria-hidden="true" />
          </Show>
          <span>{state() === 'offline' ? offlineLabel : onlineLabel}</span>
        </div>
      </div>
    </Show>
  ), host)
  let timer = 0
  const goOffline = () => {
    window.clearTimeout(timer)
    setState('offline')
  }
  const goOnline = () => {
    setState((current) => (current === 'offline' ? 'back' : current))
    window.clearTimeout(timer)
    timer = window.setTimeout(() => setState((current) => (current === 'back' ? 'idle' : current)), 4000)
  }
  if (!navigator.onLine) goOffline()
  window.addEventListener('offline', goOffline)
  window.addEventListener('online', goOnline)
}
