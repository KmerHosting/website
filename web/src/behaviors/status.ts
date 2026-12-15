// Status screens: the reload button, and the expected end of a maintenance printed in the
// visitor's own time zone (the server only knows the ISO date).
import { formatExpectedEnd } from '@/lib/platform-status'

export function installStatusScreens() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-kh-action="reload"]') : null
    if (!target) return
    event.preventDefault()
    window.location.reload()
  })
  const end = document.querySelector<HTMLElement>('[data-slot="maintenance-end"][data-expected-end]')
  const meta = end?.closest<HTMLElement>('[data-kh-back-template]')
  if (!end || !meta) return
  const value = formatExpectedEnd(end.dataset.expectedEnd ?? null, document.documentElement.lang || 'en')
  if (value) end.textContent = (meta.dataset.khBackTemplate ?? '{{time}}').replace('{{time}}', value)
}
