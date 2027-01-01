// Top corner of the maintenance screen (island): home, hidden when the visitor is already on the
// home page, and the light/dark switch.
import { createSignal, onMount, Show } from 'solid-js'
import { theme, toggleTheme } from '@/behaviors/theme'
import { Button, IconButton } from '@/carbon'
import { Asleep, Home, Light } from '@/carbon/icons'
import { statusSupportCopy } from '@/lib/status-support'

const trim = (path: string) => path.replace(/\/+$/, '')

export function StatusTools(props: { home: string; homeLabel: string; locale: string }) {
  const copy = statusSupportCopy(props.locale)
  // The page is one template for every address, so only the browser knows where the visitor is.
  const [away, setAway] = createSignal(false)
  onMount(() => setAway(trim(window.location.pathname) !== trim(props.home) && trim(window.location.pathname) !== ''))
  const isDark = () => theme() === 'g100'
  return (
    <>
      <Show when={away()}>
        <Button href={props.home} kind="ghost" hasIconOnly aria-label={props.homeLabel} title={props.homeLabel}><Home size={20} aria-hidden="true" /></Button>
      </Show>
      <IconButton data-kh-track="theme.toggle" label={isDark() ? copy.lightTheme : copy.darkTheme} align="bottom-start" kind="ghost" onClick={toggleTheme}>
        <Show when={isDark()} fallback={<Asleep size={20} aria-hidden="true" />}><Light size={20} aria-hidden="true" /></Show>
      </IconButton>
    </>
  )
}
