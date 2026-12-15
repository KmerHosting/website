// Website theme (Carbon white or g100), kept in localStorage like the Next.js site
// (components/carbon-theme-provider.tsx). Dark is the default until the visitor picks light.
import { createSignal } from 'solid-js'

export type WebsiteTheme = 'white' | 'g100'

const STORAGE_KEY = 'kmerhosting-website-theme'
const THEME_EVENT = 'kmerhosting-website-theme-change'

export function currentTheme(): WebsiteTheme {
  if (typeof window === 'undefined') return 'g100'
  let saved: string | null = null
  try { saved = window.localStorage.getItem(STORAGE_KEY) } catch { /* storage blocked */ }
  if (saved === 'white' || saved === 'g100') return saved
  if (saved === 'g10') return 'white'
  if (saved === 'g90') return 'g100'
  return 'g100'
}

const [theme, setTheme] = createSignal<WebsiteTheme>('g100')
export { theme }

function apply(next: WebsiteTheme) {
  setTheme(next)
  document.documentElement.dataset.carbonTheme = next
  document.documentElement.style.colorScheme = next === 'g100' ? 'dark' : 'light'
}

export function toggleTheme() {
  const next: WebsiteTheme = theme() === 'g100' ? 'white' : 'g100'
  try { window.localStorage.setItem(STORAGE_KEY, next) } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(THEME_EVENT))
}

export function installTheme() {
  apply(currentTheme())
  const refresh = () => apply(currentTheme())
  window.addEventListener('storage', (event) => { if (event.key === STORAGE_KEY) refresh() })
  window.addEventListener(THEME_EVENT, refresh)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    try { if (!window.localStorage.getItem(STORAGE_KEY)) refresh() } catch { /* storage blocked */ }
  })
}
